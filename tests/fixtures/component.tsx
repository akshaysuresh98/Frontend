import { Inter, JetBrains_Mono } from 'next/font/google';

export function Search() {
  return (
    <div>
      <input className="rounded-md border px-3 py-2 outline-none" placeholder="Search orders" />
      <button className="transition-all rounded-md px-3 py-2">Find order</button>
    </div>
  );
}
