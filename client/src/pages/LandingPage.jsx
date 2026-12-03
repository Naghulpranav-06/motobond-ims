import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import CapabilitiesSection from '../components/landing/CapabilitiesSection.jsx';
import CorporateFooter from '../components/landing/CorporateFooter.jsx';
import EnquiryFormSection from '../components/landing/EnquiryFormSection.jsx';
import HeroSection from '../components/landing/HeroSection.jsx';
import IndustriesServedSection from '../components/landing/IndustriesServedSection.jsx';
import ProductCategoriesSection from '../components/landing/ProductCategoriesSection.jsx';
import QuoteBasketBar from '../components/landing/QuoteBasketBar.jsx';
import RevealSection from '../components/landing/RevealSection.jsx';
import SpecFinderSection from '../components/landing/SpecFinderSection.jsx';
import SubstrateBondSelector from '../components/landing/SubstrateBondSelector.jsx';
import { useQuoteBasket } from '../hooks/useQuoteBasket.js';
import {
  getBondRecommendation,
  SUBSTRATE_OPTIONS,
  THERMAL_ENVIRONMENTS,
} from '../utils/substrateAdvisor.js';

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [enquiryPrefill, setEnquiryPrefill] = useState(null);

  const [primarySubstrate, setPrimarySubstrate] = useState(
    SUBSTRATE_OPTIONS[0]
  );
  const [secondarySubstrate, setSecondarySubstrate] = useState(
    SUBSTRATE_OPTIONS[2]
  );
  const [thermalEnv, setThermalEnv] = useState(THERMAL_ENVIRONMENTS[1]);
  const [isBondFilterActive, setIsBondFilterActive] = useState(false);
  const [matchedSkuCount, setMatchedSkuCount] = useState(null);

  const {
    items: basketItems,
    hasSku: hasBasketSku,
    toggleItem: toggleBasketSku,
    removeItem: removeBasketSku,
    clearBasket,
    maxItems: maxBasketItems,
  } = useQuoteBasket();

  const recommendation = useMemo(
    () =>
      getBondRecommendation(primarySubstrate, secondarySubstrate, thermalEnv),
    [primarySubstrate, secondarySubstrate, thermalEnv]
  );

  const activateBondFilter = (nextPrimary, nextSecondary, nextThermal) => {
    const rec = getBondRecommendation(nextPrimary, nextSecondary, nextThermal);
    setIsBondFilterActive(true);
    setSelectedCategory(rec.category);
  };

  const handlePrimaryChange = (value) => {
    setPrimarySubstrate(value);
    activateBondFilter(value, secondarySubstrate, thermalEnv);
  };

  const handleSecondaryChange = (value) => {
    setSecondarySubstrate(value);
    activateBondFilter(primarySubstrate, value, thermalEnv);
  };

  const handleThermalChange = (value) => {
    setThermalEnv(value);
    activateBondFilter(primarySubstrate, secondarySubstrate, value);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleApplyToSpecFinder = () => {
    activateBondFilter(primarySubstrate, secondarySubstrate, thermalEnv);
    scrollToSection('spec-finder');
  };

  const handleResetBondFilter = () => {
    setIsBondFilterActive(false);
    setSelectedCategory('All');
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setIsBondFilterActive(false);
    }
  };

  const handleBrowseAndScrollToSpecFinder = (category) => {
    setIsBondFilterActive(false);
    setSelectedCategory(category);
    scrollToSection('spec-finder');
  };

  const handleEnquireProduct = (product) => {
    setEnquiryPrefill({
      productId: product._id,
      sku: product.sku,
      name: product.name,
      category: product.category,
      fromBasket: false,
    });
    scrollToSection('enquiry');
  };

  const handleRequestBasketQuote = () => {
    if (basketItems.length === 0) return;
    setEnquiryPrefill({
      items: basketItems,
      category: basketItems[0]?.category,
      fromBasket: true,
    });
    scrollToSection('enquiry');
  };

  return (
    <>
      <main className="pb-16 sm:pb-0">
        <HeroSection />
        <RevealSection>
          <SubstrateBondSelector
            primarySubstrate={primarySubstrate}
            secondarySubstrate={secondarySubstrate}
            thermalEnv={thermalEnv}
            recommendation={recommendation}
            isBondFilterActive={isBondFilterActive}
            matchedSkuCount={matchedSkuCount}
            onChangePrimary={handlePrimaryChange}
            onChangeSecondary={handleSecondaryChange}
            onChangeThermalEnv={handleThermalChange}
            onApplyToSpecFinder={handleApplyToSpecFinder}
            onResetBondFilter={handleResetBondFilter}
          />
        </RevealSection>
        <RevealSection>
          <SpecFinderSection
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            onEnquireProduct={handleEnquireProduct}
            bondMatch={{
              active: isBondFilterActive,
              category: recommendation.category,
              minThicknessMm: recommendation.minThicknessMm,
            }}
            onMatchedCountChange={setMatchedSkuCount}
            hasBasketSku={hasBasketSku}
            onToggleBasketSku={toggleBasketSku}
          />
        </RevealSection>
        <RevealSection>
          <ProductCategoriesSection
            onBrowseCategory={handleBrowseAndScrollToSpecFinder}
          />
        </RevealSection>
        <RevealSection>
          <IndustriesServedSection
            onSelectCategory={handleBrowseAndScrollToSpecFinder}
          />
        </RevealSection>
        <RevealSection>
          <CapabilitiesSection />
        </RevealSection>
        <RevealSection>
          <EnquiryFormSection
            prefill={enquiryPrefill}
            onEnquirySubmitted={({ clearBasket: shouldClear }) => {
              if (shouldClear) clearBasket();
            }}
          />
        </RevealSection>
      </main>
      <CorporateFooter />

      {/* Never stack both: QuoteBasketBar replaces mobile sticky Request Quote CTA when items exist */}
      {basketItems.length > 0 ? (
        <QuoteBasketBar
          items={basketItems}
          maxItems={maxBasketItems}
          onRemoveItem={removeBasketSku}
          onClearBasket={clearBasket}
          onRequestQuote={handleRequestBasketQuote}
        />
      ) : (
        <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E2E8F0] bg-white/95 p-3 backdrop-blur-md sm:hidden">
          <button
            type="button"
            onClick={() => scrollToSection('enquiry')}
            className="btn-signal w-full rounded-lg py-2.5 text-sm"
          >
            Request Quote
            <ArrowRight className="btn-icon h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
