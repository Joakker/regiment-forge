import { Printer } from 'lucide-react'

export default function Header({ disabled }: { disabled: boolean }) {
  return <header>
    <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="32" />
    <h1>Regiment Forge</h1>
    <button disabled={disabled} onClick={() => window.print()}><Printer size={17}/> Print sheet</button>
  </header>
}
