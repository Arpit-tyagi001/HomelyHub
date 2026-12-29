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

const cleanCity = (text) => text.toLowerCase().replaceAll(" ", "")

const createTripPlan = async(req,res) => {
  try {
    const parsed = tripInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        status: "fail",
        message: parsed.error.issues[0]?.message || "Invalid trip parameters",
      });
    }

    const { destination, budget, days, people, interests } = parsed.data;
    const plan = await planTrip({
      destination,
      budget,
      days,
      people,
      interests,
    });

    const perNight = budget / days;

    const city = cleanCity(destination);

    const properties = await Property.find({
      $or:[
        {"address.city": city},
        {"address.state": city},
        {"address.area": city}
      ],
      price:{$lte: perNight},
      maximumGuest:{$gte: Number(people)},
    }).limit(6);

    res.status(200).json({
      status: "success",
      data:{plan, properties, perNight}
    })
  } catch (error) {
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