import React from "react";
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from "./pages/Home";
import CommissionPage from './pages/CommissionPage'
import CommissionFull from './pages/CommissionFull'
import CommissionPresentation from './pages/CommissionPresentation'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/commission/:id" element={<CommissionPresentation/>} />
        <Route path="/solution/:id" element={<CommissionPage/>} />
        <Route path="/commission/:id/full" element={<CommissionFull/>} />
      </Routes>
    </BrowserRouter>
  )
}