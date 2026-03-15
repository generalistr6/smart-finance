import React from 'react';
import { Card, Typography } from 'antd';

const { Title, Paragraph } = Typography;

export const Dashboard: React.FC = () => {
    return (
        <div style={{ padding: 24 }}>
            <Title level={2} style={{ color: 'white' }}>Dashboard</Title>
            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Title level={4} style={{ color: 'white' }}>Welcome to Smart-Finance</Title>
                <Paragraph style={{ color: 'rgba(255, 255, 255, 0.65)' }}>
                    Your personalized asset management dashboard.
                </Paragraph>
            </Card>
        </div>
    );
};
