import React from 'react';
import { Card, Typography, Table, Statistic, Row, Col } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const { Title, Text } = Typography;

export const TaxEstimator: React.FC = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['tax-simulation'],
        queryFn: async () => {
            const response = await apiClient.get('/tax-simulation');
            return response.data;
        },
        refetchInterval: 60000,
    });

    if (isLoading) return <div style={{ color: 'white' }}>Loading...</div>;

    const columns = [
        { title: 'Ticker', dataIndex: 'ticker', key: 'ticker' },
        { title: 'Name', dataIndex: 'name', key: 'name' },
        {
            title: 'Profit (KRW)',
            dataIndex: 'profit_krw',
            key: 'profit_krw',
            render: (val: number) => <Text style={{ color: val >= 0 ? '#3f8600' : '#cf1322' }}>{val.toLocaleString('ko-KR')} ₩</Text>
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Capital Gains Tax Estimator (US Stocks 22%)</Title>
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Statistic title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Total Taxable Profit</span>} value={data.taxable_profit_krw} prefix="₩" precision={0} valueStyle={{ color: '#fff' }} />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Statistic title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Estimated Tax (22%)</span>} value={data.estimated_tax_krw} prefix="₩" precision={0} valueStyle={{ color: '#cf1322' }} />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                        <Statistic title={<span style={{ color: 'rgba(255,255,255,0.65)' }}>Applied FX Rate</span>} value={data.fx_rate} prefix="₩" precision={2} valueStyle={{ color: '#fff' }} />
                    </Card>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} bordered={false}>
                <Title level={4} style={{ color: 'white' }}>US Stock Profit Details</Title>
                <Table dataSource={data.details} columns={columns} rowKey="ticker" pagination={false} />
            </Card>
        </div>
    );
};
