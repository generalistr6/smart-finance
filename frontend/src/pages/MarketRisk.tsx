import React from 'react';
import { Card, Typography } from 'antd';

const { Title } = Typography;

export const MarketRisk: React.FC = () => {
    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Market & FX Risk</Title>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Title level={4} style={{ color: 'white' }}>Coming Soon</Title>
            </Card>
        </div>
    );
};
