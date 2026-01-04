import React from "react";
import ListPage from "@components/common/layout/ListPage";
import PageWrapper from "@components/common/layout/PageWrapper";
import { DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from "@constants";
import apiConfig from "@constants/apiConfig";
import useListBase from "@hooks/useListBase";
import useTranslate from "@hooks/useTranslate";
import { commonMessage } from "@locales/intl";
import { BaseTooltip } from "@components/common/form/BaseTooltip";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { formSize } from "@constants/masterData";
import { orderNumber } from "@utils";
import BaseTable from "@components/common/table/BaseTable";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { convertDateTimeToString, convertStringToDateTime } from "@utils/dayHelper";
import { showErrorMessage } from "@services/notifyService";


const CategoryListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();

    const objectName = translate.formatMessage(commonMessage.category);
    const { data, mixinFuncs, queryFilter, loading, setLoading, pagination, serializeParams } = useListBase({
        apiConfig: apiConfig.category,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: objectName,
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response.data.content,
                        total: response.data.totalElements,
                    };
                }
            };
            funcs.additionalActionColumnButtons = (dataRow) => ({
                editCategory: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.category.update?.permissionCode, apiConfig.category.getById?.permissionCode]);
                    return (
                        <BaseTooltip type="edit" objectName={objectName}>
                            <Button
                                type="link"
                                disabled={!hasPerm}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (hasPerm) {
                                        navigate(funcs.getItemDetailLink(record), {
                                            state: { action: 'edit', prevPath: location.pathname },
                                        });
                                    }
                                }}
                                style={{ padding: 0 }}
                            >
                                <EditOutlined style={{ color: hasPerm ? undefined : 'grey' }}/>
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteCategory: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.category.delete?.permissionCode]);
                    return (
                        <BaseTooltip type="delete" objectName={objectName}>
                            <Button
                                type="link"
                                disabled={!hasPerm}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (hasPerm) {
                                        funcs.showDeleteItemConfirm(record.id);
                                    }
                                }}
                                style={{ padding: 0 }}
                            >
                                <DeleteOutlined style={{ color: hasPerm ? 'red' : 'grey' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
            funcs.handleDeleteItemError = (error) => {
                if (error.response?.data?.code === 'ERROR-CATEGORY-0001') {
                    showErrorMessage('Danh mục đang được sử dụng, không thể xóa');
                    // mixinFuncs.setSubmit(false);
                    setLoading(false);
                } else {
                    showErrorMessage(error?.response?.data?.message);
                    // mixinFuncs.setSubmit(false);
                    setLoading(false);
                }
            };
        },
    });

    const columns = [
        {
            title: '#',
            dataIndex: 'index',
            key: 'id',
            render: (text, record, index) => {
                return orderNumber(pagination, index);
            },
            width: formSize.ordinal,
        },
        { title: translate.formatMessage(commonMessage.categoryName), dataIndex: 'name' },
        {
            title: translate.formatMessage(commonMessage.createdDate),
            dataIndex: 'createdDate',
            render: (createdDate) => {
                const modifiedDate = convertStringToDateTime(createdDate, DEFAULT_FORMAT, DEFAULT_FORMAT).add(
                    7,
                    'hour',
                );
                const modifiedDateTimeString = convertDateTimeToString(modifiedDate, DEFAULT_FORMAT);
                return (
                    <div style={{ fontSize: 14, whiteSpace: 'nowrap' }}>{modifiedDateTimeString}</div>
                );
            },
            width: 200,
        },
        mixinFuncs.renderStatusColumn({ width: 140 }),
        mixinFuncs.renderActionColumn(
            {
                editCategory: true,
                deleteCategory: true,
            },
            { width: 150 },
        ),
    ];
    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.categoryName),
            colSpan: 5,
        },
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                actionBar={mixinFuncs.renderActionBar()}
                baseTable={
                    <BaseTable
                        onChange={mixinFuncs.changePagination}
                        columns={columns}
                        dataSource={data}
                        loading={loading}
                        rowKey={(record) => record.id}
                        pagination={pagination}
                    />
                }
            />
        </PageWrapper>
    );
};

export default CategoryListPage;