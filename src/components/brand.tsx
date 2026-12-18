import Link from "next/link";
import { Lightbulb } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="CityLight home">
      <span className="brand-icon">
        <Lightbulb size={21} />
      </span>
      <span>
        CityLight
        <span
          style={{
            display: "block",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: ".08em",
            opacity: 0.7,
            marginTop: 1,
          }}
        >
          STREETLIGHT RESPONSE
        </span>
      </span>
    </Link>
  );
}
