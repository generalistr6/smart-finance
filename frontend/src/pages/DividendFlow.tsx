import React from 'react';
import { Card, Typography, Table, Row, Col, Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const { Title, Text } = Typography;

export const DividendFlow: React.FC = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['portfolio'],
        queryFn: async () => {
            const response = await apiClient.get('/portfolio');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white' }}>Loading...</div>;

    let totalAnnualDividends = 0;

    const dividendData = data?.map((item: any) => {
        const annualDividend = (item.current_price * item.quantity) * (item.dividend_yield / 100);
        totalAnnualDividends += annualDividend;
        return {
            ...item,
            annual_dividend: annualDividend
        };
    })?.filter((item: any) => item.dividend_yield > 0);

    const columns = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker' },
        { title: 'Yield (%)', dataIndex: 'dividend_yield', key: 'dividend_yield', render: (val: number) => `${val.toFixed(2)}%` },
        { title: 'Estimated Annual', dataIndex: 'annual_dividend', key: 'annual_dividend', render: (val: number) => <Text style={{ color: '#52c41a' }}>{val.toFixed(2)}</Text> },
    ];

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Dividend Flow (Expected)</Title>
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={12}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Statistic title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Total Annual Dividends</span>} value={totalAnnualDividends} precision={2} valueStyle={{ color: '#52c41a' }} />
                    </Card>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                <Table dataSource={dividendData} columns={columns} rowKey="id" pagination={false} />
            </Card>
        </div>
    );
};
