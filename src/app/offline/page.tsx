import { WifiSlash } from "@phosphor-icons/react/dist/ssr";

export const metadata = { title: "Offline" };

export default function Offline() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <WifiSlash weight="bold" className="mx-auto size-10 text-fg-2" aria-hidden />
        <h1 className="mt-4 text-2xl">You&rsquo;re offline</h1>
        <p className="mt-2 max-w-[320px] text-fg-2">Receipts are checked against the server, so Papers needs a connection. Reconnect and try again.</p>
      </div>
    </main>
  );
}
