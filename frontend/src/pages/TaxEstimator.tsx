import React from 'react';
import { Card, Typography, Table, Statistic, Row, Col } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useAppStore } from '../store/useAppStore';

const { Title, Text } = Typography;

export const TaxEstimator: React.FC = () => {
    const { currency } = useAppStore();
    const { data, isLoading } = useQuery({
        queryKey: ['tax-simulation'],
        queryFn: async () => {
            const response = await apiClient.get('/tax-simulation');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white', padding: 24 }}>Loading...</div>;

    const fxRate = data?.fx_rate || 1400;

    const formatMoney = (krw: number) => {
        if (currency === 'USD') {
            return `$${(krw / fxRate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        return `₩${Math.round(krw).toLocaleString()}`;
    };

    const columns: any[] = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker', render: (text: string) => <Text style={{ color: 'white' }}>{text}</Text> },
        { title: 'Name', dataIndex: 'name', key: 'name', render: (text: string) => <Text style={{ color: 'rgba(255,255,255,0.65)' }}>{text}</Text> },
        {
            title: 'Profit Rate (%)',
            dataIndex: 'profit_rate',
            key: 'profit_rate',
            align: 'right',
            render: (val: number) => (
                <Text style={{ color: (val || 0) >= 0 ? '#52c41a' : '#ff4d4f' }}>
                    {(val || 0).toFixed(2)}%
                </Text>
            )
        },
        {
            title: 'Profit',
            dataIndex: 'profit_krw',
            key: 'profit',
            align: 'right',
            render: (_: any, record: any) => {
                return (
                    <Text style={{ color: (record.profit_krw || 0) >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
                        {formatMoney(record.profit_krw || 0)}
                    </Text>
                );
            }
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Capital Gains Tax Estimator (US Stocks 22%)</Title>
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Statistic 
                            title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Total Taxable Profit</span>} 
                            value={currency === 'USD' ? (data?.taxable_profit_krw || 0) / fxRate : (data?.taxable_profit_krw || 0)} 
                            precision={currency === 'USD' ? 2 : 0}
                            prefix={currency === 'USD' ? '$' : '₩'}
                            valueStyle={{ color: '#fff' }} 
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Statistic 
                            title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Estimated Tax (22%)</span>} 
                            value={currency === 'USD' ? (data?.estimated_tax_krw || 0) / fxRate : (data?.estimated_tax_krw || 0)} 
                            precision={currency === 'USD' ? 2 : 0}
                            prefix={currency === 'USD' ? '$' : '₩'}
                            valueStyle={{ color: '#cf1322' }} 
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Statistic title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Applied FX Rate</span>} value={data?.fx_rate || 0} prefix="₩" precision={2} valueStyle={{ color: '#fff' }} />
                    </Card>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Title level={4} style={{ color: 'white' }}>US Stock Profit Details</Title>
                <Table 
                    dataSource={data?.details || []} 
                    columns={columns} 
                    rowKey="ticker" 
                    pagination={false} 
                    style={{ backgroundColor: 'transparent' }} 
                />
            </Card>
        </div>
    );
};
