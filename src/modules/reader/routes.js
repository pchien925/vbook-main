import apiConfig from '@constants/apiConfig';
import ReaderListPage from '.';
import { commonMessage } from '@locales/intl';
import ReaderSavePage from './ReaderSavePage';
import ReaderSubjectListPage from './subject';
const paths = {
    readerListPage: '/reader',
    readerSavePage: '/reader/:id',
    subjectListPage: '/reader/:id/subject',
};
export default {
    readerListPage: {
        path: paths.readerListPage,
        auth: true,
        component: ReaderListPage,
        permission: [apiConfig.reader.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.reader,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [{ breadcrumbName: t.formatMessage(messages.reader) }];
            },
        },
    },
    readerSavePage: {
        path: paths.readerSavePage,
        component: ReaderSavePage,
        separateCheck: true,
        auth: true,
        permission: [apiConfig.reader.create.permissionCode, apiConfig.reader.update.permissionCode],
        pageOptions: {
            objectName: commonMessage.reader,
            listPageUrl: paths.readerListPage,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.reader), path: paths.readerListPage },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    readerSubjectListPage: {
        path: paths.subjectListPage,
        auth: true,
        component: ReaderSubjectListPage,
        permission: [apiConfig.subject.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subject,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { 
                        breadcrumbName: t.formatMessage(messages.reader),
                        path: paths.readerListPage,
                    },
                    {
                        breadcrumbName: title || t.formatMessage(messages.subject),
                    },
                ];
            },
        },
    },
};
