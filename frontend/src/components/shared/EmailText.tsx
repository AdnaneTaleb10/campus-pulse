/** An email address that wraps before the @ when it doesn't fit on one line. */
export default function EmailText({ email }: { email: string }) {
  const at = email.lastIndexOf("@");

  return (
    <>
      {email.slice(0, at)}
      <wbr />
      {email.slice(at)}
    </>
  );
}
