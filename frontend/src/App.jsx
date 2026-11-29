
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Heart, Home, Compass } from 'lucide-react'

function HomePage() {
  return <div className="p-8">Home</div>
}

function DiscoverPage() {
  return <div className="p-8">Discover</div>
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <h1 className="text-2xl font-bold tracking-tight">
          coy<span className="text-pink-500">.</span>
        </h1>
      </header>

      <main className="mx-auto max-w-5xl">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
        </Routes>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex justify-center gap-16 border-t border-white/10 bg-[#101116] p-4">
        <NavLink to="/" className="flex flex-col items-center gap-1 text-sm">
          <Home size={21} />
          Home
        </NavLink>

        <NavLink to="/discover" className="flex flex-col items-center gap-1 text-sm">
          <Compass size={21} />
          Discover
        </NavLink>
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
