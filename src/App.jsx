import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Calculator from "@/pages/Calculator";
import SaleLeaseback from "@/pages/SaleLeaseback";
import EffectiveRent from "@/pages/EffectiveRent";
import AdminDashboard from "@/pages/AdminDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/sale-leaseback" element={<SaleLeaseback />} />
          <Route path="/effective-rent" element={<EffectiveRent />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
