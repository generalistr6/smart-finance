import React from 'react';
import { Card, Typography, Table, Progress } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useAppStore } from '../store/useAppStore';

const { Title, Text } = Typography;

export const GrowthTracker: React.FC = () => {
    const { currency } = useAppStore();
    const { data, isLoading } = useQuery({
        queryKey: ['portfolio_growth'],
        queryFn: async () => {
            const response = await apiClient.get('/portfolio');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white', padding: 24 }}>Loading...</div>;

    const fxRate = data?.fx_rate || 1400;

    const formatPrice = (price: number, market: string) => {
        if (currency === 'KRW') {
            const krwVal = market === 'US' ? price * fxRate : price;
            return `₩${Math.round(krwVal).toLocaleString()}`;
        } else {
            const usdVal = market === 'KR' ? price / fxRate : price;
            return `$${usdVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
    };

    const columns = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker', render: (text: string) => <Text style={{ color: 'white' }}>{text}</Text> },
        { 
            title: 'Current Price', 
            dataIndex: 'current_price', 
            key: 'current_price', 
            render: (val: number, record: any) => <Text style={{ color: '#fff' }}>{formatPrice(val, record.market)}</Text> 
        },
        { 
            title: 'Target Price', 
            dataIndex: 'target_price', 
            key: 'target_price', 
            render: (val: number, record: any) => <Text style={{ color: '#fff' }}>{formatPrice(val, record.market)}</Text> 
        },
        {
            title: 'Progress to Target',
            key: 'progress',
            render: (_: any, record: any) => {
                if (record.target_price <= 0) return 'N/A';
                const percent = (record.current_price / record.target_price) * 100;
                return <Progress percent={Math.min(100, parseFloat(percent.toFixed(1)))} strokeColor={percent >= 90 ? '#52c41a' : '#1890ff'} />;
            }
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Growth Tracker (Ten-Bagger Roadmap)</Title>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Table 
                    dataSource={data?.items || []} 
                    columns={columns} 
                    rowKey="id" 
                    pagination={false} 
                    style={{ backgroundColor: 'transparent' }} 
                />
            </Card>
        </div>
    );
};
