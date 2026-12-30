import Navbar from './Navbar'

export default function Layout({ children }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-gray-100 py-4 text-center text-xs text-gray-400">
        Mentor Virtuel IA — MESRS Bénin · Guide National d'Orientation 2024-2025
      </footer>
    </div>
  )
}
