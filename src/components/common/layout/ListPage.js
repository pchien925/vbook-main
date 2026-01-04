import { Card, Flex, Spin } from 'antd';
import React from 'react';

import styles from './ListPage.module.scss';

function ListPage({ searchForm, actionBar, baseTable, loading = false, children, title, style }) {
    return (
        <Card className={styles.baseListPage} style={style}>
            <Spin spinning={loading}>
                <div className={styles.title}>{title}</div>
                <div className={styles.baseListPageList}>
                    {(searchForm || actionBar) && <Flex
                        justify="space-between"
                        style={{
                            width: '100%',
                            margin: '0px 0px 24px 0px',
                        }}
                    >
                        <div style={{ flex: '1' }}>{searchForm}</div>
                        <div className={styles.actionBar}>{actionBar}</div>
                    </Flex>}

                    <div className={styles.actionBar}>{baseTable}</div>
                </div>
                {children}
            </Spin>
        </Card>
    );
}

export default ListPage;