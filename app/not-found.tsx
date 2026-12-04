import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Out of bounds</h1>
      <p className="lede">That page doesn&apos;t exist. It may have moved, or the link has a typo.</p>
      <p><Link href="/" className="btn">Back to the home page</Link></p>
    </div>
  );
}
