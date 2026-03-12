import React from 'react';
import { Card, Typography, Table, Progress } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const { Title } = Typography;

export const GrowthTracker: React.FC = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['portfolio'],
        queryFn: async () => {
            const response = await apiClient.get('/portfolio');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white' }}>Loading...</div>;

    const columns = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker' },
        { title: 'Current Price', dataIndex: 'current_price', key: 'current_price', render: (val: number) => val.toFixed(2) },
        { title: 'Target Price', dataIndex: 'target_price', key: 'target_price', render: (val: number) => val.toFixed(2) },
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
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                <Table dataSource={data?.items || []} columns={columns} rowKey="id" pagination={false} />
            </Card>
        </div>
    );
};
