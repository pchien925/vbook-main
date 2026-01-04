import React, { useEffect, useRef } from 'react';
import { Modal } from 'antd';
import { CloseOutlined } from '@ant-design/icons';

const VideoBookModal = ({ open, onCancel, link }) => {

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            closeIcon={null}
            footer={null}
            styles={{
                content: { padding: 0, margin: 0 },
                body: { height: '85vh', width: '100%', padding: 0, margin: 0 },
            }}
            width="80vw"
            destroyOnClose
        >
            <CloseOutlined
                onClick={onCancel}
                style={{
                    fontSize: '24px',
                    color: 'red',
                    height: '50px',
                    width: '40px',
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    cursor: 'pointer',
                    zIndex: 1000,
                    background: 'rgba(255, 255, 255, 0.8)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px',
                }}
            />
            <iframe
                width="100%"
                height="100%"
                src={link}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ border: 'none' }}
                title="video-preview"
            ></iframe>
        </Modal>
    );
};

export default VideoBookModal;
