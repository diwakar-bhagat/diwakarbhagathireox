import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSelector, useStore } from "react-redux";

const AuthModel = lazy(() => import("../components/AuthModel"));

// Runs `action` now if signed in; otherwise opens the sign-in modal and runs it
// once sign-in succeeds. Dismissing the modal drops the action.
export function useSignInThen() {
  const { userData } = useSelector((state) => state.user);
  const [open, setOpen] = useState(false);
  const store = useStore();
  const pendingAction = useRef(null);

  useEffect(() => {
    if (!userData || !pendingAction.current) return;
    const action = pendingAction.current;
    pendingAction.current = null;
    action();
  }, [userData]);

  const requireSignIn = useCallback(
    (action) => {
      if (userData) {
        action();
        return;
      }
      pendingAction.current = action;
      setOpen(true);
    },
    [userData],
  );

  // AuthModel calls onClose itself right after a successful sign-in (child effects
  // run before ours), which closes the modal; only a dismissal while still signed
  // out drops the pending action.
  const handleClose = useCallback(() => {
    if (!store.getState().user.userData) pendingAction.current = null;
    setOpen(false);
  }, [store]);

  const authModal = open ? (
    <Suspense fallback={null}>
      <AuthModel onClose={handleClose} />
    </Suspense>
  ) : null;

  return { requireSignIn, authModal };
}
