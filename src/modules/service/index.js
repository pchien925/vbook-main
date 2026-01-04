import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import { Button, Col, Form, Row, Tag } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import BaseTable from '@components/common/table/BaseTable';
import {
    DATE_FORMAT_DISPLAY,
    DATE_FORMAT_VALUE,
    DEFAULT_FORMAT,
    DEFAULT_FORMAT_ZERO,
    DEFAULT_TABLE_ISPAGED_0,
    SERVICE_PERIOD_KIND_MONTH,
    SERVICE_PERIOD_KIND_YEAR,
    SORT_DATE,
} from '@constants';
import PageWrapper from '@components/common/layout/PageWrapper';
import ListPage from '@components/common/layout/ListPage';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import useAuth from '@hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { convertUtcToLocalTime, decryptValue, formatDateString, formatMoney, orderNumber, validCheckFields } from '@utils';
import { kindOptions, kindPeriodOptions } from '@constants/masterData';
import { getSessionStorageWithExpiry } from '@utils/sessionStorage';
import PageNotSessionKey from '@components/common/page/PageNotSessionKey';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import routes from '@routes';
import { CalendarOutlined } from '@ant-design/icons';
import { BaseForm } from '@components/common/form/BaseForm';
import SelectField from '@components/common/form/SelectField';
import useFetch from '@hooks/useFetch';
import TextField from '@components/common/form/TextField';
import { ClearOutlined, SearchOutlined, NotificationOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import DatePickerField from '@components/common/form/DatePickerField';
import ServiceDetailModal from './ServiceDetailModal';
import useDisclosure from '@hooks/useDisclosure';
import styles from './index.module.scss';
import useSettingUnit from '@hooks/useSettingUnit';

dayjs.extend(isBetween);

const ServiceListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const { isAdmin } = useAuth();
    const location = useLocation();
    const { pathname: pagePath } = useLocation();
    const search = location.search;
    const periodValues = translate.formatKeys(kindPeriodOptions, ['label']);
    const dataValueKey = JSON.parse(getSessionStorageWithExpiry('sessionKey'));
    const navigate = useNavigate();
    const [nameFilter, setNameFilter] = useState(null);
    const [dataService, setDataService] = useState([]);
    const [form] = Form.useForm();
    const kindValues = translate.formatKeys(kindOptions, ['label']);
    const queryParameters = new URLSearchParams(window.location.search);
    const [paginationInfo, setPaginationInfo] = useState({ current: 1, pageSize: 50, total: null });
    const handlePaginationChange = (pagination) => {
        setPaginationInfo(pagination);
    };
    const resetPageRef = useRef(null);

    const handleResetPage = () => {
        if (resetPageRef.current) {
            resetPageRef.current(); // Gọi hàm reset trang 1 từ BaseTable
        }
    };

    const [openCreateModal, handlersCreateModal] = useDisclosure(false);
    const [dataModal, setDataModal] = useState();

    const { moneyUnit, dateUnit, dateTimeUnit, decimalSeparator, groupSeparator } = useSettingUnit();

    const priceValue = (value) => {
        return formatMoney(value ? value : 0, {
            groupSeparator: groupSeparator,
            decimalSeparator: decimalSeparator,
            currentcy: moneyUnit,
            currentDecimal: '0',
        });
    };
    
    const { data, mixinFuncs, queryFilter, loading, serializeParams, checkKey, setLoading } = useListBase({
        apiConfig: {
            getList: apiConfig.service.getList,
            getById: apiConfig.service.getById,
            update: apiConfig.service.update,
            delete: apiConfig.service.delete,
        },
        localSearch: true,
        options: {
            isPaged: DEFAULT_TABLE_ISPAGED_0,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        isSessionKey: true,
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    const decryptedContent =
                        response?.data?.content?.length > 0
                            ? response.data.content.map((item) => {
                                return {
                                    ...item,
                                    name: decryptValue(dataValueKey?.decrytSecretKey, `${item.name}`),
                                };
                            })
                            : [];
                    setDataService(decryptedContent);
                    return {
                        data: decryptedContent,
                        total: response.data.totalElements,
                    };
                } else return {};
            };
            funcs.getCreateLink = (record) => {
                return `${pagePath}/create${search}`;
            };
            funcs.getItemDetailLink = (dataRow) => {
                return `${pagePath}/${dataRow.id}${search}`;
            };
            funcs.changeFilter = (filter) => {
                if (filter.name) {
                    setNameFilter(filter.name);
                    delete filter.name;
                }

                mixinFuncs.setQueryParams(
                    serializeParams({
                        ...filter,
                    }),
                );
            };
            const prepareGetListParams = funcs.prepareGetListParams;
            funcs.prepareGetListParams = (params) => {
                return {
                    // ...prepareGetListParams(params),
                    isPaged: DEFAULT_TABLE_ISPAGED_0,
                    sortDate: SORT_DATE,
                };
            };
            funcs.additionalActionColumnButtons = () => ({
                serviceSchedule: ({ id, name, status, studentName, state }) => (
                    <BaseTooltip title={translate.formatMessage(commonMessage.serviceSchedule)}>
                        <Button
                            type="link"
                            style={{ padding: '0' }}
                            disabled={status === -1}
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(
                                    routes.serviceScheduleListPage.path +
                                        `?serviceId=${id}`,
                                );
                            }}
                        >
                            <CalendarOutlined />
                        </Button>
                    </BaseTooltip>
                ),
                listNotification: ({ id, name, status, studentName, state }) => (
                    <BaseTooltip title={translate.formatMessage(commonMessage.notificationGroup)}>
                        <Button
                            type="link"
                            style={{ padding: '0' }}
                            disabled={status === -1}
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(
                                    routes.notificationGroupServiceListPage.path +
                                        `?serviceId=${id}`,
                                );
                            }}
                        >
                            <NotificationOutlined />
                        </Button>
                    </BaseTooltip>
                ),
            });
        },
    });
    const columns = [
        {
            title: '#',
            dataIndex: 'index',
            key: 'id',
            render: (text, record, index) => {
                return orderNumber(paginationInfo, index);
            },
            width: 50,
        },
        {
            title: translate.formatMessage(commonMessage.name),
            dataIndex: 'name',
        },
        {
            title: 'Start Date',
            width: 180,
            render(dataRow) {
                return (
                    <div style={{ fontWeight: 'normal' }}>
                        {convertUtcToLocalTime(dataRow?.startDate, dateUnit, dateUnit)}
                    </div>
                );
            },
        },
        {
            title: 'Due Date',
            width: 180,
            render(dataRow) {
                const expirationDate = dataRow?.expirationDate ?
                    dayjs(
                        convertUtcToLocalTime(dataRow.expirationDate, dateUnit, dateUnit),
                        dateUnit,
                    ) : checkDate(dataRow?.startDate, dataRow?.periodKind).add(1, 'day');

                const date = dayjs(expirationDate).format(dateUnit);
                return (
                    <div style={{ fontWeight: 'normal' }}>
                        {date}
                    </div>
                );
            },
        },
        {
            title: 'Estimation',
            width: 120,
            dataIndex: 'daysToExpiration',
            align: 'center',
            render: (dataRow) => {
                if (dataRow) {
                    const text = dataRow > 1 ? 'days' : 'day';
                    return <span>{dataRow} {text}</span>;
                } else return <></>;
            },
        },
        {
            title: translate.formatMessage(commonMessage.money),
            dataIndex: 'money',
            align: 'end',
            render(totalMoney) {
                const price = decryptValue(dataValueKey?.decrytSecretKey, `${totalMoney}`);
                return <div>{priceValue(price)}</div>;
            },
            width: 200,
        },
        {
            title: translate.formatMessage(commonMessage.groupService),
            dataIndex: ['serviceGroupName'],
            render: (name) => {
                return <span>{decryptValue(dataValueKey?.decrytSecretKey, `${name}`)}</span>;
            },
        },
        {
            title: 'Remind',
            dataIndex: 'periodKind',
            width: 150,
            align: 'center',
            render(dataRow) {
                const kind = dataRow != null ? periodValues.find((item) => item.value == dataRow) : null;
                return dataRow ? (
                    <Tag color={kind.color} style={{ textAlign: 'center' }}>
                        {kind.label}
                    </Tag>
                ) : (
                    <Tag />
                );
            },
        },
        mixinFuncs.renderActionColumn(
            {
                serviceSchedule: mixinFuncs.hasPermission([apiConfig.serviceSchedule.getList.baseURL]),
                listNotification: mixinFuncs.hasPermission([apiConfig.serviceNotification.getList.baseURL]),
                edit: true,
                delete: true,
            },
            { width: '160px' },
        ),
    ];

    // useEffect(() => {
    //     mixinFuncs.getList();
    // }, [ checkKey ]);
    // useEffect(() => {
    //     const handleStorageChange = (event) => {
    //         if (event.key === 'sessionKey') {
    //             const dataValueKey = JSON.parse(getSessionStorageWithExpiry('sessionKey'));
    //             if (dataValueKey?.decrytSecretKey) setCheckKey(true);
    //             else setCheckKey(false);
    //         } else {
    //             setCheckKey(false);
    //         }
    //     };
    //     if (dataValueKey?.decrytSecretKey) {
    //         setCheckKey(true);
    //     } else {
    //         window.addEventListener('sessionStorageChange', handleStorageChange);
    //         return () => {
    //             window.removeEventListener('sessionStorageChange', handleStorageChange);
    //         };
    //     }
    // }, []);
    // useEffect(() => {
    //     mixinFuncs.getList();
    // }, [ checkKey ]);
    useEffect(() => {
        const fromDateParam = queryParameters.get('fromDate');
        const endDateParam = queryParameters.get('endDate');
        const serviceGroupId = queryParameters.get('serviceGroupId');
        const kind = queryParameters.get('kind');
        const periodKind = queryParameters.get('periodKind');
        const fromDate = fromDateParam && dayjs(fromDateParam, "ddd, DD MMM YYYY HH:mm:ss [GMT]");
        const endDate = endDateParam && dayjs(endDateParam, "ddd, DD MMM YYYY HH:mm:ss [GMT]");
        const fieldsToSet = {
            name: queryParameters.get('name'),
            serviceGroupId: serviceGroupId && Number(serviceGroupId),
            kind: kind && Number(kind),
            periodKind: periodKind && Number(periodKind),
            fromDate: fromDate,
            endDate: endDate,
        };
        const validFields = validCheckFields(fieldsToSet);
        if (validFields && data) {
            form.setFieldsValue(validFields);
            handleSearchText(validFields);
        }
    }, [ data ]);

    const handleSearchText = (values) => {
        const nameFilter = values.name;
        const serviceGroupId = values.serviceGroupId;
        const kind = values.kind;
        const periodKind = values.periodKind;
        const fromDate = values.fromDate && dayjs(values.fromDate,DEFAULT_FORMAT_ZERO).set('hour', 0).set('minute', 0).set('second', 0);
        const endDate = values.endDate && dayjs(values.endDate,DEFAULT_FORMAT_ZERO).set('hour', 23).set('minute', 59).set('second', 59);
        mixinFuncs.setQueryParams(
            serializeParams({
                ...values,
                ...(fromDate && { fromDate: fromDate }),
                ...(endDate && { endDate: endDate }),
            }),
        );
        if ( nameFilter !== null || serviceGroupId !== null || periodKind !== null || kind !== null ) {
            const filteredData = data.filter((item) => {
                const matchesName = !nameFilter || item.name.toLowerCase().includes(nameFilter.toLowerCase());
                const matchesKind = !kind || item.kind === kind;
                const matchesServiceGroupId = !serviceGroupId || item.serviceGroupId === serviceGroupId;
                const matchesPeriodKind = !periodKind || item.periodKind === periodKind;
                let matchesDateRange = true;
                if (values.fromDate && values.endDate) {
                    matchesDateRange = (dayjs(item?.startDate, DEFAULT_FORMAT).isAfter(fromDate)) && (dayjs(item?.startDate, DEFAULT_FORMAT).isBefore(endDate));
                } else if  (values.fromDate) {
                    matchesDateRange = (dayjs(item.startDate, DEFAULT_FORMAT).isAfter(fromDate));
                } else if  (values.endDate) {
                    matchesDateRange = (dayjs(item.startDate, DEFAULT_FORMAT).isBefore(endDate));
                }
                
                return matchesName && matchesKind && matchesServiceGroupId && matchesPeriodKind && matchesDateRange;
            });
            setDataService(filteredData);
            handleResetPage();
        }
        setLoading(false);
    };

    const handleClearSearch = () => {
        form.resetFields();
        setDataService(data);
        handleResetPage();
    };

    const { data: groupServiceData } = useFetch(apiConfig.groupService.autocomplete, {
        immediate: true,
        params: { isPaged: DEFAULT_TABLE_ISPAGED_0 },
        mappingData: (data) =>
            data.data.content.map((item) => ({
                value: item.id,
                label: decryptValue(dataValueKey?.decrytSecretKey, `${item.name}`),
            })),
    });

    const rowClassNameDefault = (record) => {
        let className = '';
        let lastItem;
        if (record.daysToExpiration <= 7) {
            return className += ` ${styles.rowWeek}`;
        } else if (record.daysToExpiration <= 14) {
            return className += ` ${styles.rowHalfMonth}`;
        } if (record.daysToExpiration <= 30) {
            return className += ` ${styles.rowMonth}`;
        }
        return className;
    };

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            {checkKey ? (
                <>
                    <ListPage
                        searchForm={
                            <BaseForm form={form} onFinish={handleSearchText} size="bigXl">
                                <Row gutter={8} justify={'start'}>
                                    <Col span={3}>
                                        <TextField name="name" placeholder={'Service'} />
                                    </Col>
                                    <Col span={3}>
                                        <SelectField
                                            options={groupServiceData}
                                            name="serviceGroupId"
                                            placeholder={'Group Service'}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <SelectField name="kind" options={kindValues} placeholder={'Kind'} />
                                    </Col>
                                    <Col span={3}>
                                        <SelectField name="periodKind" options={periodValues} placeholder={'Period Kind'}/>
                                    </Col>
                                    <Col span={3}>
                                        {/* <DateRangePickerField
                                            name="rangeDate"
                                            placeholder="Ngày tới hạn"
                                            format={DATE_FORMAT_DISPLAY}
                                            // style={{ width: '100%' }}
                                        /> */}
                                        <DatePickerField
                                            name="fromDate"
                                            placeholder="From Date"
                                            format={dateUnit}
                                            style={{ width: '100%' }}
                                            onChange={(value) => {
                                                console.log(value);
                                            }}
                                        />
                                    </Col>
                                    <Col span={3}>
                                        <DatePickerField
                                            name="endDate"
                                            placeholder="End Date"
                                            format={dateUnit}
                                            style={{ width: '100%' }}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <Button icon={<SearchOutlined />} type="primary" htmlType="submit">
                                            {'Search'}
                                        </Button>
                                    </Col>
                                    <Col span={2}>
                                        <Button icon={<ClearOutlined />} onClick={handleClearSearch}>
                                            {'Clear'}
                                        </Button>
                                    </Col>
                                </Row>
                            </BaseForm>
                        }
                        actionBar={mixinFuncs.renderActionBar()}
                        baseTable={
                            <div className='tableService'>

                                <BaseTable
                                    style={{ cursor: 'pointer' }}
                                    columns={columns}
                                    dataSource={dataService}
                                    loading={loading}
                                    rowKey={(record) => record.id}
                                    pageLocal={true}
                                    onPaginationChange={handlePaginationChange}
                                    onResetPage={(resetToFirstPage) => {
                                        resetPageRef.current = resetToFirstPage; // Lưu hàm reset trang
                                    }}
                                    onRow={(record) => ({
                                        onClick: (e) => {
                                            e.stopPropagation();
                                            setDataModal(record);
                                            handlersCreateModal.open();
                                        },
                                    })}
                                    rowClassName={rowClassNameDefault}
                                    className={styles.baseTable}
                                />
                            </div>
                        }
                    />
                    <ServiceDetailModal
                        open={openCreateModal}
                        onCancel={() => handlersCreateModal.close()}
                        data={dataModal}
                        width={800}
                        dataSessionKey={dataValueKey}
                        setDataModal={setDataModal}
                        dataValueKey={dataValueKey}
                    />
                </>
            ) : (
                <PageNotSessionKey />
            )}
        </PageWrapper>
    );
};

const checkDate = (startDate, kind, dataPeriodKind = null) => {
    let newDate;
    const now = dayjs(formatDateString(new Date(), DEFAULT_FORMAT), DATE_FORMAT_VALUE);
    const startDateValue = dayjs(convertUtcToLocalTime(startDate, DEFAULT_FORMAT, DEFAULT_FORMAT), DEFAULT_FORMAT_ZERO);
    const periodKind = kind ? kind : dataPeriodKind;
    // if (startDate && startDateValue.isBefore(now)) 
    //     return startDate;
    // else return 0;
    if (periodKind == SERVICE_PERIOD_KIND_MONTH){
        if (startDate && startDateValue.isBefore(now)) {
            const startDay = dayjs(startDateValue).date(); 
            const currentDay = now.date();
            const differenceMonth = startDay == currentDay ? now.diff(startDateValue, 'month', true) + 2 : now.diff(startDateValue, 'month', true) + 1;
            newDate = dayjs(startDate, DEFAULT_FORMAT_ZERO).add(differenceMonth, 'month');
        } else {
            newDate = dayjs(startDate, DEFAULT_FORMAT_ZERO).add(1, 'month');
        }
    }
    else if (periodKind == SERVICE_PERIOD_KIND_YEAR){
        const startYear = dayjs(startDateValue).year();
        const currentYear = now.year();
        const startDay = dayjs(startDateValue).date();
        const currentDay = now.date();
        const startMonth = dayjs(startDateValue).month();
        const currentMonth = now.month();
        const differenceMonth =
            startYear >= currentYear
                ? 1
                : startMonth > currentMonth
                    ? Math.abs(currentYear - startYear)
                    : startMonth == currentMonth
                        ? startDay >= currentDay ? Math.abs(currentYear - startYear) : Math.abs(currentYear - startYear) + 1
                        : Math.abs(currentYear - startYear) + 1;
        // const differenceMonth = now.diff(startDate, 'year') + 1;
        newDate = dayjs(startDate, DEFAULT_FORMAT_ZERO).add(differenceMonth, 'year');
    }
    else newDate = null;
    return newDate;
};

export default ServiceListPage;
