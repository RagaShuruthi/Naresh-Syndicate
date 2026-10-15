import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductDetailModal from './components/ProductDetailModal';
import Hero from './sections/Hero';
import BrandShowcase from './sections/BrandShowcase';
import Categories from './sections/Categories';
import FeaturedProducts from './sections/FeaturedProducts';
import AboutSection from './sections/AboutSection';
import EnquiryCta from './sections/EnquiryCta';

export default function App() {
  const [currentSection, setCurrentSection] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeModalProduct, setActiveModalProduct] = useState(null);
  const [preselectedEnquiryProduct, setPreselectedEnquiryProduct] = useState(null);

  const handleNavigate = (sectionId) => {
    setCurrentSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    handleNavigate('products');
  };

  const handleProductModalOpen = (product) => {
    setActiveModalProduct(product);
  };

  const handleProductEnquire = (product) => {
    setPreselectedEnquiryProduct(product);
    handleNavigate('contact');
  };

  return (
    <div className="app-container">
      {/* Sticky Industrial Header with Verified Logo & Top Contact */}
      <Header 
        currentSection={currentSection} 
        onNavigate={handleNavigate} 
      />

      {/* Main Content Sections */}
      <main>
        {/* Hero Section with Live Banner Slider */}
        <Hero 
          onExploreClick={() => handleNavigate('products')} 
          onContactClick={() => handleNavigate('contact')} 
        />

        {/* Brand & Manufacturer Logos Strip */}
        <BrandShowcase />

        {/* 4 Core Machinery Divisions */}
        <Categories 
          onSelectCategory={handleSelectCategory} 
        />

        {/* Catalog of 14 Real Sewing & Garment Machines with Filtering */}
        <FeaturedProducts 
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectProduct={handleProductModalOpen}
        />

        {/* Company Background & Tirupur Location */}
        <AboutSection 
          onContactClick={() => handleNavigate('contact')}
        />

        {/* Working Commercial Quotation & Contact CTA */}
        <EnquiryCta 
          preselectedProduct={preselectedEnquiryProduct} 
        />
      </main>

      {/* Professional Industrial Footer */}
      <Footer 
        onNavigate={handleNavigate} 
      />

      {/* Quick Specs & Quotation Modal */}
      <ProductDetailModal 
        product={activeModalProduct} 
        onClose={() => setActiveModalProduct(null)}
        onEnquire={handleProductEnquire}
      />
    </div>
  );
}
