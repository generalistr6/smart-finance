import React from 'react';
import { Card, Typography, Row, Col, Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Pie } from '@ant-design/charts';
import { apiClient } from '../api/client';
import { useAppStore } from '../store/useAppStore';

const { Title } = Typography;

export const Rebalancing: React.FC = () => {
    const { currency } = useAppStore();
    const { data, isLoading } = useQuery({
        queryKey: ['rebalancing'],
        queryFn: async () => {
            const response = await apiClient.get('/rebalancing');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white', padding: 24 }}>Loading...</div>;

    const fxRate = data.fx_rate || 1400;

    const pieData = [
        { type: 'Stable Assets', value: data.stable_value },
        { type: 'Aggressive Assets', value: data.aggressive_value },
    ];

    const config = {
        appendPadding: 10,
        data: pieData,
        angleField: 'value',
        colorField: 'type',
        radius: 0.9,
        label: {
            type: 'inner',
            offset: '-30%',
            content: ({ percent }: any) => `${(percent * 100).toFixed(0)}%`,
            style: {
                fontSize: 14,
                textAlign: 'center',
            },
        },
        interactions: [{ type: 'element-active' }],
        theme: 'dark',
    };

    const totalValue = currency === 'USD' ? data.total_value_krw / fxRate : data.total_value_krw;

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Rebalancing & Tax Simulator</Title>
            <Row gutter={16}>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Title level={4} style={{ color: 'white' }}>Current Allocation</Title>
                        <Pie {...config} />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Title level={4} style={{ color: 'white' }}>Total Value</Title>
                        <Statistic
                            value={totalValue}
                            prefix={currency === 'USD' ? '$' : '₩'}
                            precision={currency === 'USD' ? 2 : 0}
                            valueStyle={{ color: '#fff' }}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};
