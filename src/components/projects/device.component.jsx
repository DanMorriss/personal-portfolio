import Image from "react-bootstrap/Image";

import "./device.styles.css";

/**
 * A device with a project on its screen. It arrives, then its screen switches on, once
 * something round it has the `on` class (see useSeen). A laptop also opens.
 */
const Device = ({ device, title, src, clip, className }) => {
  const name = `${title} on a ${device === "mobile" ? "phone" : device}`;
  return (
    <div className={`device device-${device} ${className}`}>
      {device === "laptop" ? (
        <>
          <div className="device-lid">
            <Image src={src} alt={name} className="device-top" />
            <span className="device-screen" />
          </div>
          <Image src={src} alt="" className="device-base" />
        </>
      ) : (
        <>
          <Image src={src} alt={name} />
          {clip && (
            <span
              className="device-clip"
              style={{ backgroundImage: `url(${clip})` }}
            />
          )}
          <span className="device-screen" />
        </>
      )}
    </div>
  );
};

export default Device;
