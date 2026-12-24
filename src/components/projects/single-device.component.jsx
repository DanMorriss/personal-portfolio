import Device from "./device.component";
import { useSeen } from "../../hooks/use-seen";

/** The one device a phone's layout shows for a project. */
const SingleDevice = ({ project: { title, mockups, clip, world } }) => {
  const [ref, seen] = useSeen(0.3);
  return (
    <div ref={ref} className={`single-device ${seen ? "on" : ""}`}>
      <Device
        device={mockups.mobile ? "mobile" : "laptop"}
        title={title}
        world={world}
        src={mockups.mobile ?? mockups.laptop}
        clip={mockups.mobile && clip}
        className=""
      />
    </div>
  );
};

export default SingleDevice;
