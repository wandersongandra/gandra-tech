import Header from '@/components/Header'
import Footer from '@/components/Footer'
import './guides.css'

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
    </>
  )
}
