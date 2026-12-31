import { characterSvg } from "@/lib/art";

export default function Art({ name, className = "" }) {
  return <span className={`art ${className}`} dangerouslySetInnerHTML={{ __html: characterSvg(name) }} />;
}
