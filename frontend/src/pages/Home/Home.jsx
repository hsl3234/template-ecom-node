import React, { useState, useEffect } from 'react';
import WelcomeSlider from '../../components/WelcomeSlider/WelcomeSlider';
import PromoSection from '../../components/PromoSection/PromoSection';
import CategoriesSection from '../../components/CategoriesSection/CategoriesSection';
import PopularProducts from '../../components/PopularProducts/PopularProducts';
import BrandsSection from '../../components/BrandsSection/BrandsSection';
import './Home.css';

const Home = ({ onNavigate }) => {
  return (
    <div className="home-page">
      <WelcomeSlider />
      <PromoSection onNavigate={onNavigate} />
      <CategoriesSection onNavigate={onNavigate} />
      <PopularProducts onNavigate={onNavigate} />
      <BrandsSection onNavigate={onNavigate} />
    </div>
  );
};

export default Home;

