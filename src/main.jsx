import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell.jsx'
import { Home } from './pages/Home.jsx'
import { Category, Compare, Contact, Directory, Favorites, Missing, Privacy, Recent, Settings, Terms } from './pages/Pages.jsx'
import { ToolPage } from './pages/ToolPage.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="tools" element={<Directory />} />
          <Route path="tools/:slug" element={<ToolPage />} />
          <Route path="recent" element={<Recent />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="settings" element={<Settings />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="compare/local-vs-cloud-tools" element={<Compare />} />
          <Route path=":cat" element={<Category />} />
          <Route path="*" element={<Missing />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
