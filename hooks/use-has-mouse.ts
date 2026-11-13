import { useEffect, useState } from "react";

function useHasMouse() {
  const [hasMouse, setHasMouse] = useState(false);

  useEffect(() => {
    const fineMq = window.matchMedia("(pointer: fine)");
    const anyFineMq = window.matchMedia("(any-pointer: fine)");

    const update = () => {
      setHasMouse(fineMq.matches || anyFineMq.matches);
    };

    update();
    fineMq.addEventListener("change", update);
    anyFineMq.addEventListener("change", update);

    return () => {
      fineMq.removeEventListener("change", update);
      anyFineMq.removeEventListener("change", update);
    };
  }, []);

  return hasMouse;
}

export default useHasMouse;
