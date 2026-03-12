import React from 'react';
import { Card, Typography, Row, Col, Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Pie } from '@ant-design/charts';
import { apiClient } from '../api/client';

const { Title } = Typography;

export const Rebalancing: React.FC = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['rebalancing'],
        queryFn: async () => {
            const response = await apiClient.get('/rebalancing');
            return response.data;
        },
        refetchInterval: 60000, // 1 min polling
    });

    if (isLoading) return <div style={{ color: 'white' }}>Loading...</div>;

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

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Rebalancing & Tax Simulator</Title>
            <Row gutter={16}>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Title level={4} style={{ color: 'white' }}>Current Allocation</Title>
                        <Pie {...config} />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Title level={4} style={{ color: 'white' }}>Total Value</Title>
                        <Statistic
                            value={data.total_value_krw}
                            prefix="₩"
                            precision={0}
                            valueStyle={{ color: '#fff' }}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};
