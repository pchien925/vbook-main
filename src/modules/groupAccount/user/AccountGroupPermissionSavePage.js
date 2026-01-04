import PageWrapper from '@components/common/layout/PageWrapper';
import apiConfig from '@constants/apiConfig';
import useSaveBase from '@hooks/useSaveBase';
import useTranslate from '@hooks/useTranslate';
import React from 'react';
import { defineMessages } from 'react-intl';
import { generatePath, useParams } from 'react-router-dom';
import AccountGroupPermissionForm from './AccountGroupPermissionForm';
import routes from '../routes';
import { showErrorMessage } from '@services/notifyService';

const messages = defineMessages({
    accountGroup: 'Nhóm tài khoản',
    objectName: 'nhóm tài khoản',
});

const AccountGroupPermissionSavePage = () => {
    const accountGroupId = useParams();
    const translate = useTranslate();
    const { detail, mixinFuncs, loading, setIsChangedFormValues, isEditing, title } = useSaveBase({
        apiConfig: {
            getById: apiConfig.accountGroup.getById,
            create: apiConfig.accountGroup.create,
            update: apiConfig.accountGroup.update,
        },
        options: {
            getListUrl: generatePath(routes.accountGroupListPage.path, { accountGroupId }),
            objectName: translate.formatMessage(messages.objectName),
        },
        override: (funcs) => {
            funcs.onSaveError = (err) => {
                if (err.code === 'ERROR-SUBJECT-ERROR-0001') {
                    showErrorMessage('Khóa học đã tồn tại');
                    mixinFuncs.setSubmit(false);
                } else {
                    mixinFuncs.handleShowErrorMessage(err, showErrorMessage);
                    mixinFuncs.setSubmit(false);
                }
            };
        },
    });

    return (
        <PageWrapper
            loading={loading}
            routes={[
                {
                    breadcrumbName: translate.formatMessage(messages.accountGroup),
                    path: generatePath(routes.accountGroupListPage.path, { accountGroupId }),
                },
                { breadcrumbName: title },
            ]}
            title={title}
        >
            <AccountGroupPermissionForm
                setIsChangedFormValues={setIsChangedFormValues}
                dataDetail={detail ? detail : {}}
                formId={mixinFuncs.getFormId()}
                isEditing={isEditing}
                actions={mixinFuncs.renderActions()}
                onSubmit={mixinFuncs.onSave}
            />
        </PageWrapper>
    );
};

export default AccountGroupPermissionSavePage;
