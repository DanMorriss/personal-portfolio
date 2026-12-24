import Device from "./device.component";
import { useSeen } from "../../hooks/use-seen";

/** One of a project's devices, in its place in the row that they pass through together. */
const DriftingDevice = ({ project, device }) => {
  const [ref, seen] = useSeen();
  const { title, mockups, clip, world } = project;
  const pair = !mockups.mobile;
  return (
    <div className="device-stage">
      <div
        ref={ref}
        className={`devices ${pair ? "devices-pair" : ""} ${seen ? "on" : ""}`}
      >
        <Device
          device={device}
          title={title}
          world={world}
          src={mockups[device]}
          clip={device === "mobile" ? clip : undefined}
          className="device-standing"
        />
      </div>
    </div>
  );
};

export default DriftingDevice;
