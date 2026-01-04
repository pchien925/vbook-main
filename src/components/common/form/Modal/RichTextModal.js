import React, { useEffect, useState } from 'react';
import { Modal, Button, Segmented } from 'antd';
import { DesktopOutlined, MobileOutlined } from '@ant-design/icons';
import RichTextField from '../RichTextField';

const RichTextModal = ({
    open,
    onOk,
    onCancel,
    initialValue = '',
    title = 'Soạn thảo nội dung',
}) => {
    const [value, setValue] = useState(initialValue);
    const [mode, setMode] = useState('desktop');

    useEffect(() => {
        setValue(initialValue); 
    }, [initialValue]);

    const handleOk = () => {
        onOk(value); 
    };

    const handleCancel = () => {
        setValue(initialValue);
        onCancel();
    };

    const previewConfig = {
        desktop: {
            width: 1200,
            deviceFrame: false,
        },
        mobile: {
            width: 475, 
            deviceFrame: true,
        },
    };

    const config = previewConfig[mode];

    return (
        <Modal
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{title}</span>
                    <Segmented
                        options={[
                            { value: 'desktop', icon: <DesktopOutlined />, label: 'Desktop' },
                            { value: 'mobile', icon: <MobileOutlined />, label: 'Mobile' },
                        ]}
                        value={mode}
                        onChange={(val) => setMode(val)}
                        size="small"
                    />
                </div>
            }
            open={open}
            onOk={handleOk}
            onCancel={handleCancel}
            width={config.width}
            maskClosable={false}
            closeIcon={null}
            footer={[
                <Button key="cancel" onClick={handleCancel}>Hủy</Button>,
                <Button key="submit" type="primary" onClick={handleOk}>Chèn</Button>,
            ]}
        >
            <RichTextField
                value={value}
                onChange={setValue}
                style={{ height: '75vh', marginBottom: config.deviceFrame ? 72 : 48 }}
            />
        </Modal>
    );
};

export default RichTextModal;