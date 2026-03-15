import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Space, Typography, Card, Select, App } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EditOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { apiClient } from '../api/client';
import { v4 as uuidv4 } from 'uuid';
import { useAppStore } from '../store/useAppStore';

const { Title, Text } = Typography;
const { Option } = Select;

export const PortfolioManager: React.FC = () => {
    const queryClient = useQueryClient();
    const { currency } = useAppStore();
    const { message: msg } = App.useApp();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [options, setOptions] = useState<{ value: string; label: string }[]>([]);
    const [selectedMarket, setSelectedMarket] = useState<string>('US');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form] = Form.useForm();

    const { data, isLoading } = useQuery({
        queryKey: ['portfolio_all'],
        queryFn: async () => {
            const response = await apiClient.get('/portfolio');
            return response.data;
        },
    });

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
        { title: 'Name', dataIndex: 'name', key: 'name', render: (text: string) => <Text style={{ color: 'rgba(255,255,255,0.65)' }}>{text}</Text> },
        { title: 'Market', dataIndex: 'market', key: 'market' },
        { title: 'Category', dataIndex: 'category', key: 'category' },
        {
            title: 'Quantity',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (val: number) => <Text style={{ color: 'white' }}>{val.toLocaleString('en-US', { maximumFractionDigits: 4 })}</Text>
        },
        {
            title: 'Avg Price',
            dataIndex: 'avg_price',
            key: 'avg_price',
            render: (val: number, record: any) => <Text style={{ color: '#faad14' }}>{formatPrice(val, record.market)}</Text>
        },
        {
            title: 'Target Price',
            dataIndex: 'target_price',
            key: 'target_price',
            render: (val: number, record: any) => <Text style={{ color: '#52c41a' }}>{formatPrice(val, record.market)}</Text>
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => (
                <Space>
                    <Button type="text" icon={<EditOutlined />} onClick={() => showEditModal(record)} />
                    <Button danger type="text" icon={<DeleteOutlined />} onClick={() => deleteMutation.mutate(record.id)} />
                </Space>
            ),
        },
    ];

    // ... (rest of mutations and handlers remain the same)
    const handleTickerChange = (value: string) => {
        if (!value) return;
        let market = 'US';
        const upperVal = value.toUpperCase();
        if (upperVal.startsWith('KRW-') || upperVal.endsWith('.KS') || upperVal.endsWith('.KQ') || /^\d+$/.test(value)) {
            market = 'KR';
        }
        setSelectedMarket(market);
    };

    const handleSearch = async (value: string) => {
        if (!value || value.length < 2) {
            setOptions([]);
            return;
        }
        setIsSearching(true);
        try {
            const res = await apiClient.get(`/search-ticker?query=${value}`);
            const data = res.data.map((item: any) => ({
                value: item.symbol,
                label: `${item.symbol} - ${item.shortname} (${item.exchDisp})`
            }));
            setOptions(data);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const addMutation = useMutation({
        mutationFn: async (newItem: any) => {
            return await apiClient.post('/portfolio', newItem);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['portfolio_all'] });
            msg.success('Stock added to portfolio');
            setIsModalVisible(false);
            setEditingId(null);
            form.resetFields();
        },
        onError: (error: any) => {
            msg.error(error.response?.data?.detail || 'Failed to add stock');
        }
    });

    const editMutation = useMutation({
        mutationFn: async ({ id, updatedItem }: { id: string, updatedItem: any }) => {
            return await apiClient.put(`/portfolio/${id}`, updatedItem);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['portfolio_all'] });
            msg.success('Portfolio updated');
            setIsModalVisible(false);
            setEditingId(null);
            form.resetFields();
        },
        onError: (error: any) => {
            msg.error(error.response?.data?.detail || 'Failed to update portfolio');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return await apiClient.delete(`/portfolio/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['portfolio_all'] });
            msg.success('Item deleted');
        },
        onError: () => {
            msg.error('Failed to delete item');
        }
    });

    const showAddModal = () => {
        setEditingId(null);
        form.resetFields();
        setSelectedMarket('US');
        setIsModalVisible(true);
    };

    const showEditModal = (record: any) => {
        setEditingId(record.id);
        setSelectedMarket(record.market || 'US');
        form.setFieldsValue({
            ticker: record.ticker,
            name: record.name,
            market: record.market,
            category: record.category,
            quantity: record.quantity,
            avg_price: record.avg_price,
            target_price: record.target_price,
            dividend_yield: record.dividend_yield,
        });
        setOptions([{ value: record.ticker, label: record.ticker }]);
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingId(null);
        form.resetFields();
    };

    const handleOk = () => {
        form.validateFields().then(values => {
            if (editingId) {
                editMutation.mutate({ id: editingId, updatedItem: { ...values, id: editingId } });
            } else {
                addMutation.mutate({ ...values, id: uuidv4() });
            }
        });
    };

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Title level={2} style={{ color: 'white', margin: 0 }}>Portfolio Settings</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={showAddModal}>Add Item</Button>
            </div>

            <Card style={{ backgroundColor: '#1f1f1f', borderColor: '#303030' }} variant="borderless">
                <Table
                    dataSource={data?.items || []}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{ pageSize: 10 }}
                    style={{ backgroundColor: 'transparent' }}
                />
            </Card>

            <Modal
                title={editingId ? "Edit Portfolio Item" : "Add Portfolio Item"}
                open={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                confirmLoading={addMutation.isPending || editMutation.isPending}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="ticker" label="Ticker" rules={[{ required: true }]}>
                        <Select
                            showSearch
                            placeholder="Type to search (e.g. AAPL)"
                            filterOption={false}
                            onSearch={handleSearch}
                            onChange={handleTickerChange}
                            notFoundContent={isSearching ? <span>Loading...</span> : null}
                            options={options}
                        />
                    </Form.Item>
                    <div style={{ display: 'none' }}>
                        <Form.Item name="name"><Input /></Form.Item>
                        <Form.Item name="market"><Input /></Form.Item>
                        <Form.Item name="dividend_yield"><InputNumber /></Form.Item>
                    </div>

                    <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                        <Select style={{ width: 120 }}>
                            <Option value="Stable">Stable</Option>
                            <Option value="Aggressive">Aggressive</Option>
                        </Select>
                    </Form.Item>

                    <Space style={{ display: 'flex', flexWrap: 'wrap' }}>
                        <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
                            <InputNumber min={0} step={0.1} />
                        </Form.Item>
                        <Form.Item name="avg_price" label="Average Price" rules={[{ required: true }]}>
                            <InputNumber min={0} step={1} prefix={selectedMarket === 'US' ? '$' : '₩'} />
                        </Form.Item>
                        <Form.Item name="target_price" label="Target Price" rules={[{ required: true }]}>
                            <InputNumber min={0} step={1} prefix={selectedMarket === 'US' ? '$' : '₩'} />
                        </Form.Item>
                    </Space>
                </Form>
            </Modal>
        </div>
    );
};
