import React, { useEffect, useRef, useState } from 'react'
import { FaArrowLeft, FaCheckCircle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import axios from 'axios';
import { ServerUrl } from '../App';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import { clearPaymentProcessing, setPaymentProcessing } from '../redux/uiSlice';
import { useSignInThen } from '../hooks/useSignInThen';
import { goHome } from '../utils/goHome';
import { formatInr } from '../utils/formatInr';
import { formatPassDuration, formatPassEnd, passLabel } from '../utils/passStatus';

const INCLUDED = [
  "Voice interviews in the HR and Technical rounds",
  "A full report after every interview",
  "Your interview history",
];

const HOW_PASSES_WORK = [
  ["When does my pass start?", "As soon as you pay. It ends 24 hours, 7 days or 30 days later."],
  ["What if I buy a pass while one is active?", "The new pass starts now and your current one ends. We'll warn you before you pay."],
  ["Does it renew?", "No. It's a one-time payment."],
  ["What about my free interviews?", "They never expire, and they aren't used while a pass is active."],
  ["Can I get a refund?", "Passes aren't refunded."],
];

function Pricing() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const store = useStore()
  const { userData } = useSelector((state) => state.user)
  const { requireSignIn, authModal } = useSignInThen()
  const [catalog, setCatalog] = useState(null)
  const [loadError, setLoadError] = useState("")
  const [loadingPlan, setLoadingPlan] = useState(null)
  const [confirmPlan, setConfirmPlan] = useState(null)
  const confirmButtonRef = useRef(null)

  // Move focus into the replace-pass dialog so it's announced and reachable on any screen size.
  useEffect(() => {
    if (confirmPlan) confirmButtonRef.current?.focus()
  }, [confirmPlan])

  useEffect(() => {
    return () => {
      dispatch(clearPaymentProcessing())
    }
  }, [dispatch])

  useEffect(() => {
    let cancelled = false
    axios.get(ServerUrl + "/api/payment/plans")
      .then((res) => { if (!cancelled) setCatalog(res.data) })
      .catch((error) => {
        console.error("failed to load plans", error)
        if (!cancelled) setLoadError("Passes couldn't be loaded. Check your connection and refresh the page.")
      })
    return () => { cancelled = true }
  }, [])

  const activePass = userData?.entitlement?.passType ? userData.entitlement : null

  const pay = async (plan) => {
    setConfirmPlan(null)
    if (!window.Razorpay) {
      dispatch(setPaymentProcessing({ status: "error", message: "The payment window couldn't load. Refresh the page and try again." }))
      return;
    }

    try {
      setLoadingPlan(plan.id)
      dispatch(setPaymentProcessing({ status: "processing" }))

      const result = await axios.post(ServerUrl + "/api/payment/order", { planId: plan.id }, { withCredentials: true })

      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: result.data.amount,
        currency: "INR",
        name: "HireOX",
        description: plan.label,
        order_id: result.data.id,
        handler: async function (response) {
          try {
            const verifypay = await axios.post(ServerUrl + "/api/payment/verify", response, { withCredentials: true })
            if (verifypay.data.user) dispatch(setUserData(verifypay.data.user))
            dispatch(setPaymentProcessing({ status: "success" }))
            setLoadingPlan(null);
            window.setTimeout(() => navigate("/interview"), 320);
          } catch (error) {
            console.error("payment verification failed", error);
            dispatch(setPaymentProcessing({ status: "error", message: "Your payment went through but couldn't be confirmed yet. Refresh in a minute; your pass will appear." }))
            setLoadingPlan(null);
          }
        },
        modal: {
          ondismiss: () => {
            dispatch(setPaymentProcessing({ status: "error", message: "Payment window was closed. You weren't charged." }))
            setLoadingPlan(null);
          },
        },
        theme: { color: "#5100FF" },
      });
      rzp.on("payment.failed", () => {
        dispatch(setPaymentProcessing({ status: "error", message: "The payment failed. You weren't charged." }))
        setLoadingPlan(null);
      });
      rzp.open();
    } catch (error) {
      console.error("could not start payment", error)
      dispatch(setPaymentProcessing({ status: "error", message: "Couldn't start the payment. Try again in a minute." }))
      setLoadingPlan(null);
    }
  }

  // Buying while a pass is active replaces it, so confirm first. Read the store
  // here: if sign-in just happened, this render's userData is stale.
  const choosePlan = (plan) => {
    requireSignIn(() => {
      const entitlement = store.getState().user.userData?.entitlement
      if (entitlement?.passType) setConfirmPlan(plan)
      else pay(plan)
    })
  }

  return (
    <div className='min-h-screen py-16 px-6 relative z-10'>
      {authModal}

      <div className='max-w-6xl mx-auto mb-12 flex items-start gap-4'>
        <button onClick={() => goHome()} aria-label="Back to home" className='mt-2 p-3 rounded-full glass-card hover:bg-white/10 transition'>
          <FaArrowLeft className='text-slate-300' />
        </button>
        <div className="text-center w-full">
          <h1 className="text-4xl font-bold text-slate-100">Practise as much as you need.</h1>
          {catalog && (
            <p className="text-slate-400 mt-3 text-lg">
              Your first {catalog.freeInterviewsOnSignup} interviews are free.
            </p>
          )}
        </div>
      </div>

      {!catalog && !loadError && (
        <div className='grid md:grid-cols-3 gap-8 max-w-6xl mx-auto' aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="glass-card h-64 animate-pulse" />)}
        </div>
      )}

      {loadError && (
        <p role="alert" className="max-w-xl mx-auto text-center text-red-300">{loadError}</p>
      )}

      {catalog && (
        <>
          {confirmPlan && activePass && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="replace-pass"
                onKeyDown={(e) => { if (e.key === "Escape") setConfirmPlan(null) }}
                className="w-full max-w-xl glass-card p-6"
              >
                <h2 id="replace-pass" className="text-lg font-semibold text-slate-100">Replace your current pass?</h2>
                <p className="text-slate-300 mt-2 text-sm">
                  Your {passLabel(activePass.passType)} ends {formatPassEnd(activePass.passExpiresAt)}. Buying the {confirmPlan.label} ends it now and starts the new one. Remaining time isn't carried over.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button ref={confirmButtonRef} onClick={() => pay(confirmPlan)} className="rounded-xl bg-[#5100FF] text-white px-5 py-2.5 text-sm font-semibold">
                    Buy the {confirmPlan.label}
                  </button>
                  <button onClick={() => setConfirmPlan(null)} className="rounded-xl border border-white/20 text-slate-200 px-5 py-2.5 text-sm">
                    Keep my current pass
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className='grid md:grid-cols-3 gap-8 max-w-6xl mx-auto'>
            {catalog.plans.map((plan) => (
              <div key={plan.id} className="glass-card p-8 flex flex-col">
                <h2 className="text-xl font-semibold text-slate-100">{plan.label}</h2>
                <p className="mt-4 text-3xl font-bold text-[#A78BFA]">{formatInr(plan.amount)}</p>
                <p className="text-slate-400 mt-1">{formatPassDuration(plan.durationMs)}</p>
                <p className="text-slate-300 mt-4 text-sm">
                  Unlimited interviews, up to {catalog.dailyInterviewCap} a day.
                </p>
                <button
                  disabled={loadingPlan !== null}
                  onClick={() => choosePlan(plan)}
                  className="mt-8 w-full py-3 rounded-xl font-semibold bg-[#5100FF] text-white hover:opacity-90 disabled:opacity-60 transition"
                >
                  {loadingPlan === plan.id ? "Opening payment…" : `Get the ${plan.label}`}
                </button>
              </div>
            ))}
          </div>

          <section className="max-w-3xl mx-auto mt-16">
            <h2 className="text-2xl font-semibold text-slate-100">Every pass includes</h2>
            <ul className="mt-4 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-center gap-3 text-slate-300">
                  <FaCheckCircle className="text-[#8B5CF6] text-sm" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="max-w-3xl mx-auto mt-14">
            <h2 className="text-2xl font-semibold text-slate-100">How passes work</h2>
            <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {HOW_PASSES_WORK.map(([q, a]) => (
                <details key={q} className="py-4">
                  <summary className="cursor-pointer text-slate-100 font-medium">{q}</summary>
                  <p className="mt-2 text-slate-400">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default Pricing
