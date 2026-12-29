// recv the users info
// validate the req info
// send the information to AI planner
// calculate budget per night
// search mongoDB for suitable properties
// send both AI trip plan + matching properties back to frontend /user

import {Property} from "../Models/propertyModel.js"
import { planTrip } from "../../AI/tripPlanner.js";
import {generateDescription} from "../../AI/generateDescription.js"
import { tripInputSchema, descriptionInputSchema } from "../../AI/validation.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildLocationRegex = (destination) => {
  const parts = destination.trim().split(/\s+/).filter(Boolean).map(escapeRegex);
  if (parts.length === 0) return null;
  return new RegExp(parts.join("\\s*"), "i");
};

const createTripPlan = async(req,res) => {
  const wantsStream =
    req.query?.stream === "true" ||
    req.headers.accept?.includes("text/event-stream");

  try {
    const parsed = tripInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        status: "fail",
        message: parsed.error.issues[0]?.message || "Invalid trip parameters",
      });
    }

    const { destination, budget, days, people, interests } = parsed.data;
    const perNight = budget / days;
    const locationRegex = buildLocationRegex(destination);

    const propertyQuery = {
      ...(locationRegex
        ? {
            $or: [
              { "address.city": locationRegex },
              { "address.state": locationRegex },
              { "address.area": locationRegex },
            ],
          }
        : {}),
      price: { $lte: perNight },
      maximumGuest: { $gte: people },
    };

    if (wantsStream) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.write(`event: status\ndata: ${JSON.stringify({ step: "planning" })}\n\n`);
    }

    const [plan, properties] = await Promise.all([
      planTrip({ destination, budget, days, people, interests }),
      Property.find(propertyQuery).limit(6),
    ]);

    const payload = { status: "success", data: { plan, properties, perNight } };

    if (wantsStream) {
      res.write(`event: result\ndata: ${JSON.stringify(payload)}\n\n`);
      return res.end();
    }

    res.status(200).json(payload);
  } catch (error) {
    if (wantsStream && res.headersSent) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: "Could not create a trip plan" })}\n\n`
      );
      return res.end();
    }
    res.status(500).json({
      status: "fail",
      message:"Could not create a trip plan, please try again"
    })
  }
}


const writeDescription = async(req, res)=>{
  try{
    const parsed = descriptionInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        status: "fail",
        message: parsed.error.issues[0]?.message || "Invalid property details",
      });
    }
    const description = await generateDescription(parsed.data);
    res.status(200).json({status:"success", data:{description}})
  }catch(error){
    res.status(500).json({
      status: "fail",
      message: "Could not generate a description"
    })
  }
}
export {createTripPlan, writeDescription};