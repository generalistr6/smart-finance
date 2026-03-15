import React from 'react';
import { ProLayout } from '@ant-design/pro-components';
import { ConfigProvider, InputNumber, theme, App as AntApp, Radio, Space } from 'antd';
import koKR from 'antd/locale/ko_KR';
import { PieChartOutlined, LineChartOutlined, DollarOutlined, GlobalOutlined, AppstoreOutlined } from '@ant-design/icons';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { Dashboard } from './pages/Dashboard';
import { Rebalancing } from './pages/Rebalancing';
import { TaxEstimator } from './pages/TaxEstimator';
import { MarketRisk } from './pages/MarketRisk';
import { GrowthTracker } from './pages/GrowthTracker';
import { DividendFlow } from './pages/DividendFlow';
import { PortfolioManager } from './pages/PortfolioManager';
import { SettingOutlined } from '@ant-design/icons';
import './App.css';

const LayoutWrapper = () => {
  const location = useLocation();
  const { cashBalance, setCashBalance, currency, setCurrency } = useAppStore();

  return (
    <ProLayout
      title="Smart-Finance"
      logo="https://gw.alipayobjects.com/zos/antfincdn/upvrAjAPQX/Logo_Tech%252520UI.svg"
      layout="mix"
      navTheme="realDark"
      fixSiderbar
      contentWidth="Fluid"
      location={location}
      menuItemRender={(item, dom) => <Link to={item.path || '/'}>{dom}</Link>}
      route={{
        routes: [
          { path: '/', name: 'Dashboard', icon: <AppstoreOutlined /> },
          { path: '/rebalancing', name: 'Rebalancing & Tax', icon: <PieChartOutlined /> },
          { path: '/tax-estimator', name: 'Tax Estimator', icon: <DollarOutlined /> },
          { path: '/market-risk', name: 'Market & FX Risk', icon: <GlobalOutlined /> },
          { path: '/growth-tracker', name: 'Growth Tracker', icon: <LineChartOutlined /> },
          { path: '/dividend-flow', name: 'Dividend Flow', icon: <DollarOutlined /> },
          { path: '/portfolio', name: 'Portfolio Settings', icon: <SettingOutlined /> },
        ],
      }}
      rightContentRender={() => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingRight: 24 }}>
          <Space>
            <span style={{ color: 'rgba(255,255,255,0.85)' }}>Currency:</span>
            <Radio.Group 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)} 
              buttonStyle="solid" 
              size="small"
            >
              <Radio.Button value="USD">USD</Radio.Button>
              <Radio.Button value="KRW">KRW</Radio.Button>
            </Radio.Group>
          </Space>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'rgba(255,255,255,0.85)' }}>Cash:</span>
            <InputNumber
              value={cashBalance}
              onChange={(val) => setCashBalance(val || 0)}
              formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as unknown as number}
              style={{ width: 150 }}
            />
          </div>
        </div>
      )}
    >
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rebalancing" element={<Rebalancing />} />
        <Route path="/tax-estimator" element={<TaxEstimator />} />
        <Route path="/market-risk" element={<MarketRisk />} />
        <Route path="/growth-tracker" element={<GrowthTracker />} />
        <Route path="/dividend-flow" element={<DividendFlow />} />
        <Route path="/portfolio" element={<PortfolioManager />} />
      </Routes>
    </ProLayout>
  );
};

const App: React.FC = () => {
  return (
    <ConfigProvider locale={koKR} theme={{ algorithm: theme.darkAlgorithm, token: { colorBgLayout: '#141414' } }}>
      <AntApp>
        <BrowserRouter>
          <LayoutWrapper />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
};

export default App;
