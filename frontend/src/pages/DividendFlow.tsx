import React, { useState } from 'react';
import { Card, Typography, Table, Row, Col, Statistic, Radio, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const { Title, Text } = Typography;

export const DividendFlow: React.FC = () => {
    const [currency, setCurrency] = useState<'USD' | 'KRW'>('USD');
    
    const { data, isLoading } = useQuery({
        queryKey: ['portfolio'],
        queryFn: async () => {
            const response = await apiClient.get('/portfolio');
            return response.data; // { items: [], fx_rate: number }
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white', padding: 24 }}>Loading...</div>;

    const items = data?.items || [];
    const fx_rate = data?.fx_rate || 1400;

    let totalAnnualDividendsUSD = 0;
    let totalAnnualDividendsKRW = 0;

    const dividendData = items
        .filter((item: any) => item.dividend_yield > 0)
        .map((item: any) => {
            // Calculate in USD initially if it's US market, or KRW if KR market
            const currentPrice = item.current_price;
            const quantity = item.quantity;
            const yieldPercent = item.dividend_yield / 100;
            
            let annualUSD = 0;
            let annualKRW = 0;

            if (item.market === 'US') {
                annualUSD = currentPrice * quantity * yieldPercent;
                annualKRW = annualUSD * fx_rate;
            } else {
                annualKRW = currentPrice * quantity * yieldPercent;
                annualUSD = annualKRW / fx_rate;
            }

            totalAnnualDividendsUSD += annualUSD;
            totalAnnualDividendsKRW += annualKRW;

            return {
                ...item,
                annual_usd: annualUSD,
                annual_krw: annualKRW
            };
        });

    const formatMoney = (val: number, cur: 'USD' | 'KRW') => {
        if (cur === 'USD') {
            return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        return `₩${Math.round(val).toLocaleString()}`;
    };

    const columns = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker', render: (text: string) => <Text style={{ color: 'white' }}>{text}</Text> },
        { title: 'Name', dataIndex: 'name', key: 'name', render: (text: string) => <Text style={{ color: 'rgba(255,255,255,0.65)' }}>{text}</Text> },
        { 
            title: 'Yield (%)', 
            dataIndex: 'dividend_yield', 
            key: 'dividend_yield', 
            render: (val: number) => <Text style={{ color: '#faad14' }}>{val.toFixed(2)}%</Text> 
        },
        { 
            title: 'Estimated Annual', 
            key: 'annual_dividend', 
            render: (_: any, record: any) => (
                <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    {formatMoney(currency === 'USD' ? record.annual_usd : record.annual_krw, currency)}
                </Text>
            )
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Title level={2} style={{ color: 'white', margin: 0 }}>Dividend Flow (Expected)</Title>
                <Space>
                    <Text style={{ color: 'rgba(255,255,255,0.65)' }}>Currency:</Text>
                    <Radio.Group value={currency} onChange={(e) => setCurrency(e.target.value)} buttonStyle="solid">
                        <Radio.Button value="USD">USD ($)</Radio.Button>
                        <Radio.Button value="KRW">KRW (₩)</Radio.Button>
                    </Radio.Group>
                </Space>
            </div>

            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Statistic 
                            title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Total Annual Dividends</span>} 
                            value={currency === 'USD' ? totalAnnualDividendsUSD : totalAnnualDividendsKRW} 
                            precision={currency === 'USD' ? 2 : 0}
                            prefix={currency === 'USD' ? '$' : '₩'}
                            valueStyle={{ color: '#52c41a', fontSize: '28px' }} 
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                                Applied FX Rate: 1 USD = {fx_rate.toLocaleString()} KRW
                            </Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Table 
                    dataSource={dividendData} 
                    columns={columns} 
                    rowKey="id" 
                    pagination={false} 
                    style={{ backgroundColor: 'transparent' }}
                />
            </Card>
        </div>
    );
};
