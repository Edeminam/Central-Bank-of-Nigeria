import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Currency from './pages/Currency'
import MonetaryPolicy from './pages/MonetaryPolicy'
import Statistics from './pages/Statistics'
import News from './pages/News'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import BackToTop from './components/BackToTop'
import Assistant from './components/assistant/Assistant'
import { useSiteMotion } from './motion'
import InfoPage from './pages/InfoPage'
import { byRoute } from './content'

const titles: Record<string, string> = {
  '/about': 'About the Bank',
  '/currency': 'The Naira',
  '/monetary-policy': 'Monetary Policy',
  '/statistics': 'Data & Statistics',
  '/news': 'News & Documents',
  '/contact': 'Contact',
}

export default function App() {
  const { pathname } = useLocation()
  useSiteMotion(pathname)
  useEffect(() => {
    window.scrollTo(0, 0)
    const t = titles[pathname] ?? byRoute.get(pathname.replace(/\/$/, ''))?.title
    document.title = t ? `${t} | Central Bank of Nigeria` : 'Central Bank of Nigeria'
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-enter">
        <Routes location={pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/currency" element={<Currency />} />
          <Route path="/monetary-policy" element={<MonetaryPolicy />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/news" element={<News />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/:section/:slug" element={<InfoPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </main>
      <Footer />
      <BackToTop />
      <Assistant />
    </>
  )
}
