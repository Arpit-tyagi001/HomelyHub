import "./App.css";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { currentUser } from "./store/User/user-action";

import Main from "./components/home/Main";
import PropertyList from "./components/home/PropertyList";
import LoadingSpinner from "./components/LoadingSpinner";

const PropertyListing = lazy(() => import("./components/propertyListing/PropertyListing"));
const Accomodation = lazy(() => import("./components/accomodation/Accomodation"));
const AccomodationForm = lazy(() => import("./components/accomodation/AccomodationForm"));
const Login = lazy(() => import("./components/user/Login"));
const Signup = lazy(() => import("./components/user/Signup"));
const Profile = lazy(() => import("./components/user/Profile"));
const EditProfile = lazy(() => import("./components/user/EditProfile"));
const MyBookings = lazy(() => import("./components/myBookings/MyBookings"));
const BookingDetails = lazy(() => import("./components/myBookings/BookingDetails"));
const ForgetPassword = lazy(() => import("./components/user/ForgetPassword"));
const ResetPassword = lazy(() => import("./components/user/ResetPassword"));
const UpdatePassword = lazy(() => import("./components/user/UpdatePassword"));
const Payment = lazy(() => import("./components/payment/Payment"));
const AiTripPlanner = lazy(() => import("./components/aiTripPlanner/AiTripPlanner"));
const NotFound = lazy(() => import("./components/NotFound"));

const ProtectedRoute = ({ user, authReady, loading, children }) => {
  if (!authReady || loading) {
    return <LoadingSpinner />;
  }
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.user);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    Promise.resolve(dispatch(currentUser())).finally(() => {
      setAuthReady(true);
    });
  }, [dispatch]);

  return (
    <div className="App">
      <Toaster position="bottom-center" reverseOrder={false} />
      <Router>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Main />}>
              <Route index element={<PropertyList />} />
              <Route path="propertylist/:id" element={<PropertyListing />} />

              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route path="profile" element={<Profile />} />
              <Route
                path="editprofile"
                element={
                  <ProtectedRoute user={user} authReady={authReady} loading={loading}>
                    <EditProfile />
                  </ProtectedRoute>
                }
              />

              <Route path="ai-trip-planner" element={<AiTripPlanner />} />

              <Route path="accomodation" element={<Accomodation />} />
              <Route path="accomodationform" element={<AccomodationForm />} />

              <Route path="user/forgotPassword" element={<ForgetPassword />} />
              <Route path="user/resetPassword/:token" element={<ResetPassword />} />
              <Route
                path="user/updatepassword"
                element={
                  <ProtectedRoute user={user} authReady={authReady} loading={loading}>
                    <UpdatePassword />
                  </ProtectedRoute>
                }
              />

              <Route
                path="user/mybookings"
                element={
                  <ProtectedRoute user={user} authReady={authReady} loading={loading}>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="user/mybookings/:bookingId"
                element={
                  <ProtectedRoute user={user} authReady={authReady} loading={loading}>
                    <BookingDetails />
                  </ProtectedRoute>
                }
              />

              <Route
                path="payment/:propertyId"
                element={
                  <ProtectedRoute user={user} authReady={authReady} loading={loading}>
                    <Payment />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </div>
  );
}

export default App;
