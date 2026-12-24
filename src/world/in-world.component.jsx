import { createContext, useContext, useEffect, useRef } from "react";

/** Adds a card to the world it's in, by the world's name, and returns how to take it out. */
export const AddCard = createContext(() => {});

/** Something that's only seen where its world is: the worlds either side cover it up. */
const InWorld = ({ world, className, children }) => {
  const ref = useRef(null);
  const add = useContext(AddCard);
  useEffect(() => add(ref.current, world), [add, world]);
  return (
    <div ref={ref} className={`${className} in-world`}>
      {children}
    </div>
  );
};

export default InWorld;
