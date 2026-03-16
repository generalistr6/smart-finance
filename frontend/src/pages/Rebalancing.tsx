import React from 'react';
import { Card, Typography, Row, Col, Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Pie } from '@ant-design/charts';
import { apiClient } from '../api/client';
import { useAppStore } from '../store/useAppStore';

const { Title, Text } = Typography;

export const Rebalancing: React.FC = () => {
    const { currency, cashBalance } = useAppStore();
    const { data, isLoading } = useQuery({
        queryKey: ['rebalancing'],
        queryFn: async () => {
            const response = await apiClient.get('/rebalancing');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white', padding: 24 }}>Loading...</div>;

    const { stable_value = 0, aggressive_value = 0, total_value_krw = 0, fx_rate: dataFxRate = 1400 } = data || {};
    const fxRate = dataFxRate;

    const pieData = [
        { type: 'Stable Assets', value: stable_value },
        { type: 'Aggressive Assets', value: aggressive_value },
    ];

    const totalValue = (currency === 'USD' ? total_value_krw / fxRate : total_value_krw) + cashBalance;

    const config: any = {
        data: pieData,
        angleField: 'value',
        colorField: 'type',
        radius: 0.8,
        label: {
            text: (d: any) => {
                const total = stable_value + aggressive_value;
                if (total <= 0) return '';
                return `${((d.value / total) * 100).toFixed(0)}%`;
            },
            position: 'inside',
            style: {
                fill: '#fff',
                fontSize: 14,
                textAlign: 'center',
                fontWeight: 'bold',
            },
        },
        legend: {
            color: {
                position: 'bottom',
                alignment: 'center',
                label: {
                    style: {
                        fill: 'rgba(255, 255, 255, 0.65)',
                    },
                },
            },
        },
        tooltip: {
            showMarkers: false,
        },
        theme: 'dark',
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Rebalancing & Tax Simulator</Title>
            <Row gutter={16}>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Title level={4} style={{ color: 'white' }}>Current Allocation</Title>
                        <div style={{ height: 400 }}>
                            <Pie {...config} />
                        </div>
                    </Card>
                </Col>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                        <Title level={4} style={{ color: 'white' }}>Total Value</Title>
                        <Statistic
                            value={totalValue}
                            prefix={currency === 'USD' ? '$' : '₩'}
                            precision={currency === 'USD' ? 2 : 0}
                            valueStyle={{ color: '#52c41a', fontSize: '32px' }}
                        />
                        <div style={{ marginTop: 16 }}>
                            <Text style={{ color: 'rgba(255,255,255,0.45)' }}>
                                Includes Cash Balance: {currency === 'USD' ? '$' : '₩'} {cashBalance.toLocaleString()}
                            </Text>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};
