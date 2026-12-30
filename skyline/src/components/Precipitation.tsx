import { Snowflake } from "lucide-react";
import { useLanguage } from "../i18n";

type Props = { rain: number; snow: number };

// The two probabilities can overlap. Show the likelier event, never their sum.
export default function Precipitation({ rain, snow }: Props) {
  const { text } = useLanguage();
  const chance = Math.max(rain, snow);
  const description = text.rain + " " + rain + "% · " + text.snow + " " + snow + "%";
  return (
    <span className="precipitation" data-dry={chance === 0} title={description}>
      {snow > rain && <Snowflake size={13} aria-hidden />}
      <span aria-hidden>{chance}%</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}
