import React, { useCallback, useEffect, useState } from 'react'
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { motion as Motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import { ServerUrl } from '../App';
import { useLocation, useNavigate } from 'react-router-dom';

import logo from '../assets/image.png'
import { goHome } from "../utils/goHome";

function Auth({ isModel = false }) {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);
    const navigate = useNavigate();
    const location = useLocation();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const redirectPath = location.state?.from || null;
    // With no page to return to, go to the new homepage (a full load, see goHome).
    const finishSignIn = useCallback(() => {
        if (redirectPath) navigate(redirectPath, { replace: true });
        else goHome({ replace: true });
    }, [navigate, redirectPath]);

    useEffect(() => {
        if (isModel) return;
        if (!userData) return;
        finishSignIn();
    }, [isModel, userData, finishSignIn]);

    const handleGoogleAuth = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result?.user;
            if (!user) {
                throw new Error("Google login failed");
            }

            const idToken = await user.getIdToken();
            const response = await axios.post(
                ServerUrl + "/api/auth/google",
                {
                    idToken,
                    name: user.displayName || "",
                    email: user.email || "",
                    photoURL: user.photoURL || "",
                },
                { withCredentials: true }
            );

            dispatch(setUserData(response.data));
            if (!isModel) {
                finishSignIn();
            }
        } catch (error) {
            const authErrorCode = error?.code || "";
            if (
                authErrorCode === "auth/popup-blocked" ||
                authErrorCode === "auth/popup-closed-by-user" ||
                authErrorCode === "auth/cancelled-popup-request"
            ) {
                try {
                    await signInWithRedirect(auth, provider);
                    return;
                } catch (redirectError) {
                    console.log(redirectError);
                }
            }
            console.log(error);
            dispatch(setUserData(null));
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <div className={`
      w-full 
      ${isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"}
    `}>
            <Motion.div
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.05 }}
                className={`
        w-full 
        ${isModel ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-[32px]"}
        bg-white shadow-2xl border border-gray-200
      `}>
                <div className='flex items-center justify-center gap-3 mb-6'>
                    <div className='h-8 w-8 overflow-hidden rounded-lg bg-black text-white shadow-md shadow-black/20'>
                        <img src={logo} alt="HireOX Logo" className="h-full w-full object-cover" />
                    </div>
                    <h2 className='font-semibold text-lg'>HireOX.AI</h2>
                </div>

                <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
                    Continue with
                    <span className='bg-[#5100FF]/10 text-[#A78BFA] px-3 py-1 rounded-full inline-flex items-center gap-2'>
                        <IoSparkles size={16} />
                        AI Smart Interview

                    </span>
                </h1>

                <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8'>
                    Sign in to start AI-powered mock interviews,
                    track your progress, and unlock detailed performance insights.
                </p>


                <Motion.button
                    onClick={handleGoogleAuth}
                    disabled={isSubmitting}
                    whileHover={{ opacity: 0.9, scale: 1.03 }}
                    whileTap={{ opacity: 1, scale: 0.98 }}
                    className='w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md disabled:opacity-70 disabled:cursor-not-allowed'>
                    <FcGoogle size={20} />
                    {isSubmitting ? "Please wait..." : "Continue with Google"}


                </Motion.button>
            </Motion.div>


        </div>
    )
}

export default Auth
