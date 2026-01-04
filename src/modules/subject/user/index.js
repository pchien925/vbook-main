import ListPage from '@components/common/layout/ListPage';
import React, { useEffect, useState } from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import { AppConstants, DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE, PermissionKind } from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { defineMessages } from 'react-intl';
import BaseTable from '@components/common/table/BaseTable';
import dayjs from 'dayjs';
import { TeamOutlined, UserOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Tag } from 'antd';
import { generatePath, useNavigate, useSearchParams } from 'react-router-dom';
import { convertDateTimeToString, convertStringToDateTime } from '@utils/dayHelper';
import { convertUtcToLocalTime, orderNumber, validatePermission } from '@utils';
import routes from '../routes';
import classNames from 'classnames';
import styles from './AccountBook.module.scss';
import { kindGroupAccountOptions, statusOptions, statusSubjectOptions } from '@constants/masterData';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import AvatarField from '@components/common/form/AvatarField';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import useDisclosure from '@hooks/useDisclosure';
import ModalPermissionCreate from '@components/common/form/Modal/ModalPermissionCreate';
import useAuth from '@hooks/useAuth';
import useFetch from '@hooks/useFetch';

const message = defineMessages({
    objectName: 'nhóm tài khoản',
    code: 'Mã Khóa học',
    id: 'Id',
    accountGroup: 'Nhóm tài khoản',
    account: 'Tài khoản',
});

const AccountBookListPage = () => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const subjectId = searchParams.get('subjectId');
    const isFree = searchParams.get('isFree');
    const { permissionCodes } = useAuth();
    const kindValues = translate.formatKeys(kindGroupAccountOptions, ['label']);
    const [openedModal, handlerModal] = useDisclosure(false);
    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination, setLoading, serializeParams } =
        useListBase({
            apiConfig: apiConfig.accountBook,
            options: {
                pageSize: DEFAULT_TABLE_ITEM_SIZE,
                objectName: translate.formatMessage(message.objectName),
            },
            override: (funcs) => {
                funcs.mappingData = (response) => {
                    try {
                        if (response.result === true) {
                            return {
                                data: response.data.content,
                                total: response.data.totalElements,
                            };
                        }
                    } catch (error) {
                        return [];
                    }
                };
                // funcs.onSaveError = (err) => {
                //     if (err.code === 'ERROR-COURSE-ERROR-0001') {
                //         showErrorMessage('Khóa học đã được liên kết với khóa học');
                //         mixinFuncs.setSubmit(false);
                //     } else {
                //         mixinFuncs.handleShowErrorMessage(err, showErrorMessage);
                //         mixinFuncs.setSubmit(false);
                //     }
                // };
                funcs.handleDeleteItemError = (error) => {
                    if (error.response?.data?.code === 'ERROR-COURSE-ERROR-0001') {
                        showErrorMessage('Khóa học đã được liên kết với khóa học');
                        // mixinFuncs.setSubmit(false);
                        setLoading(false);
                    } else {
                        showErrorMessage(error?.response?.data?.message);
                        // mixinFuncs.setSubmit(false);
                        setLoading(false);
                    }
                };

                funcs.changeFilter = (filter) => {
                    mixinFuncs.setQueryParams(
                        serializeParams({
                            ...filter,
                            subjectId,
                        }),
                    );
                };
            },
        });

    const breadRoutes = [
        {
            breadcrumbName: translate.formatMessage(commonMessage.subject),
            path: generatePath(routes.subjectListPage.path),
        },
        {
            breadcrumbName: translate.formatMessage(commonMessage.accountBook),
        },
    ];

    const { execute: getAccountGroupList, data: accountGroupList } = useFetch(apiConfig.accountGroup.autocomplete, {
        immediate: false,
        mappingData: ({ data }) => data?.content?.map((item) => ({ value: item.id, label: item.name })),
    });

    const { execute: getAccountList, data: accountList } = useFetch(apiConfig.account.autocomplete, {
        immediate: false,
        mappingData: ({ data }) => data?.content?.map((item) => ({ value: item.id, label: item.fullName })),
    });

    useEffect(() => {
        getAccountGroupList({
            params: {
                bookId: subjectId,
            },
        });
        getAccountList({
            params: {
                bookId: subjectId,
            },
        });
    }, [data]);

    const searchFields = [
        {
            key: 'accountGroupId',
            placeholder: translate.formatMessage(message.accountGroup),
            type: FieldTypes.SELECT,
            options: accountGroupList,
            colSpan: 5,
        },
        {
            key: 'accountId',
            placeholder: translate.formatMessage(message.account),
            type: FieldTypes.SELECT,
            options: accountList,
            colSpan: 5,
        },
    ];

    const columns = [
        {
            title: translate.formatMessage(commonMessage.memberName),
            render: (record) => {
                return <span>{record?.account?.fullName || record?.accountGroup?.name}</span>;
            },
        },
        // {
        //     title: translate.formatMessage(commonMessage.kind),
        //     render: ({ permissionKind }) => {
        //         const kind = kindValues.find((item) => item.value == permissionKind);

        //         return (
        //             <Tag color={kind.color} style={{ textAlign: 'center' }}>
        //                 {kind.label}
        //             </Tag>
        //         );
        //     },
        //     align: 'center',
        // },
        mixinFuncs.renderActionColumn(
            {
                delete: true,
            },
            { width: '120px' },
        ),
    ];
    return (
        <div>
            <PageWrapper routes={breadRoutes}>
                <ListPage
                    // title={
                    //     <span style={{ paddingTop: 20, display: 'block' }}>
                    //         {translate.formatMessage(commonMessage.accountGroupName)}: {groupName}
                    //     </span>
                    // }
                    searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                    // actionBar={mixinFuncs.renderActionBar()}
                    actionBar={
                        permissionCodes.includes(apiConfig.accountBook?.create?.permissionCode) ? (
                            <Button
                                onClick={() => handlerModal.open()}
                                htmlType="submit"
                                type="primary"
                                style={{ marginBottom: 10 }}
                            >
                                <PlusOutlined /> Thêm mới
                            </Button>
                        ) : (
                            <></>
                        )
                    }
                    baseTable={
                        <BaseTable
                            onChange={changePagination}
                            pagination={pagination}
                            loading={loading}
                            dataSource={data}
                            columns={columns}
                        />
                    }
                />
            </PageWrapper>
            <ModalPermissionCreate
                open={openedModal}
                close={() => handlerModal.close()}
                title="Chọn nhóm để phân quyền cho sách"
                name="accountGroupId"
                label={'Nhóm'}
                apiGetList={apiConfig.accountGroup.autocomplete}
                getList={() => mixinFuncs.getList()}
                isFree={isFree}
            />
        </div>
    );
};

export default AccountBookListPage;
