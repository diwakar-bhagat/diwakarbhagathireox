import { useEffect } from "react";
import { goHome } from "../utils/goHome";

function RedirectHome() {
  useEffect(() => {
    goHome({ replace: true });
  }, []);
  return null;
}

export default RedirectHome;
