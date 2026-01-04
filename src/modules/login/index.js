import React, { useEffect, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Button, ConfigProvider, Flex, Form } from 'antd';
import apiConfig from '@constants/apiConfig';
import { setCacheAccessToken } from '@services/userService';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import InputTextField from '@components/common/form/InputTextField';
import styles from './index.module.scss';
import { accountActions, appActions } from '@store/actions';
import useAuth from '@hooks/useAuth';
import useFetch from '@hooks/useFetch';
import useFetchAction from '@hooks/useFetchAction';
import Title from 'antd/es/typography/Title';
import { showErrorMessage } from '@services/notifyService';
import { appAccount, appName, brandName, SSO_LOGIN_PASSWORD, storageKeys, UserTypes } from '@constants';
import { commonMessage } from '@locales/intl';
import { Buffer } from 'buffer';
import useTranslate from '@hooks/useTranslate';
import { setData } from '@utils/localStorage';
import { useDispatch } from 'react-redux';
window.Buffer = window.Buffer || Buffer;
const message = defineMessages({
    copyRight: '{brandName} - © Copyright {year}. All Rights Reserved',
    loginFail: 'Sai tên đăng nhập hoặc mật khẩu !!!',
    verifyFailOTP: 'Mã OTP không đúng!!!',
    verifySuccessOTP: 'Xác thực OTP thành công!!!',
    loginNoAccess: 'Loại tài khoản không phù hợp!!!',
    username: 'Username',
    otp: 'OTP',
    password: 'Password',
    cancel: 'Hủy',
});

const LoginPage = () => {
    const [isMfaSSO, setIsMfaSSO] = useState(null);
    const [urlSSO, setUrlSSO] = useState(null);
    const [inforUser, setInforUser] = useState({});
    const [otpValue, setOtpValue] = useState('');
    const [form] = Form.useForm();
    const [formOTP] = Form.useForm();
    const intl = useIntl();
    const translate = useTranslate();
    const dispatch = useDispatch();
    const base64Credentials = Buffer.from(`${appAccount.APP_USERNAME}:${appAccount.APP_PASSWORD}`).toString('base64');

    const { execute: executeCheckLoginSso } = useFetch({
        ...apiConfig.account.checkLoginSso,
    });
    const { execute: executeLoginBasic, loading } = useFetch({
        ...apiConfig.account.loginBasic,
        authorization: `Basic ${base64Credentials}`,
    });
    const { execute: executeLoginSSO, loading: loadingLoginSSO } = useFetch({
        ...apiConfig.account.tokenSSO,
    });
    const { execute: executeSSO, loading: loadingSSO } = useFetch({
        ...apiConfig.account.loginSSO,
    });
    const { execute: executeGetProfile } = useFetchAction(accountActions.getProfile, {
        loading: useFetchAction.LOADING_TYPE.APP,
    });
    const { execute: executeGetSSOConfig } = useFetchAction(accountActions.getSSOConfig, {
        loading: useFetchAction.LOADING_TYPE.APP,
    });
    
    const onFinish = (values) => {
        executeCheckLoginSso({
            onCompleted: (res) => {
                const isSsoEnabled = res.data.isEnableLoginSSO;
                dispatch(accountActions.getSSOConfigSuccess({ data: { isEnableLoginSSO: isSsoEnabled } }));
                if (isSsoEnabled === false){
                    executeLoginBasic({
                        data: { ...values, grant_type: 'password' },
                        onCompleted: (res) => {
                            handleLoginSuccess(res);
                        },
                        onError: () => showErrorMessage(translate.formatMessage(message.loginFail)),
                    });
                } else {
                    executeSSO({
                        data: { ...values },
                        onCompleted: (res) => {
                            if (res.data.isMfaEnable == false) {
                                executeLoginSSO({
                                    data: { ...values, appName: 'video-book' },
                                    onCompleted: (res) => {
                                        handleLoginSuccess(res);
                                    },
                                    onError: (err) => {
                                        showErrorMessage(translate.formatMessage(message.loginFail));
                                    },
                                });
                            } else {
                                setIsMfaSSO(res.data.isMfa);
                                if (res.data.qrUrl) {
                                    setUrlSSO(res.data.qrUrl);
                                }
                                setInforUser(values);
                            }
                        },
                        onError: () => showErrorMessage(translate.formatMessage(message.loginFail)),
                    });
                }
            },
        });
    };

    const onFinishOTP = (values) => {
        executeLoginBasic({
            data: { ...values, ...inforUser, appName: appName },
            onCompleted: (res) => {
                handleLoginSuccess(res);
            },
            onError: () => {
                showErrorMessage(translate.formatMessage(message.verifyFailOTP));
            },
        });
    };

    const handleLoginSuccess = (res) => {
        setCacheAccessToken(res.access_token);
        setData(storageKeys.USER_KIND, res.user_kind);
        executeGetProfile({ kind: res.user_kind });
        executeGetSSOConfig();
    };

    const checkUserName = (_, value) => {
        if (value) {
            const usernameRegex = /^[a-zA-Z0-9_]{2,20}$/;
            if (!usernameRegex.test(value)) {
                return Promise.reject('Username invalid !');
            }
        } else return Promise.reject('Username invalid !');

        return Promise.resolve();
    };
    const checkPassword = (_, value) => {
        if (value) {
            const passwordRegex = /^[A-Za-z\d!@#$%^&*()_+\-=.]{6,}$/;
            if (!passwordRegex.test(value)) {
                return Promise.reject('Password invalid !');
            }
        } else return Promise.reject('Password invalid !');

        return Promise.resolve();
    };

    useEffect(() => {
        const handleChangeLocale = () => {
            dispatch(appActions.changeLanguage('vi'));
        };
        handleChangeLocale();
    }, []);

    return (
        <div className={styles.loginPage}>
            {isMfaSSO == null ? (
                <div className={styles.loginForm}>
                    <Title level={3}>{intl.formatMessage(commonMessage.login).toUpperCase()}</Title>
                    <Form form={form} name="login-form" onFinish={onFinish} layout="vertical">
                        <InputTextField
                            name="username"
                            fieldProps={{ prefix: <UserOutlined /> }}
                            label={intl.formatMessage(message.username)}
                            placeholder={intl.formatMessage(commonMessage.username)}
                            size="large"
                            rules={[
                                {
                                    required: true,
                                    validator: checkUserName,
                                },
                            ]}
                        />
                        <InputTextField
                            name="password"
                            fieldProps={{ prefix: <LockOutlined /> }}
                            label={intl.formatMessage(message.password)}
                            placeholder={intl.formatMessage(commonMessage.password)}
                            size="large"
                            type="password"
                            rules={[
                                {
                                    required: true,
                                    validator: checkPassword,
                                },
                            ]}
                        />

                        <Button
                            type="primary"
                            size="large"
                            loading={loading || loadingLoginSSO || loadingSSO}
                            htmlType="submit"
                            style={{ width: '100%' }}
                        >
                            {intl.formatMessage(commonMessage.login)}
                        </Button>
                        <center className="s-mt4px">
                            <small>
                                {intl.formatMessage(message.copyRight, { brandName, year: new Date().getFullYear() })}
                            </small>
                        </center>
                    </Form>
                </div>
            ) : (
                <div style={{ width: 'max-content', minWidth: 500 }}>
                    <Title level={2}>{intl.formatMessage(commonMessage.authentication).toUpperCase()}</Title>
                    {urlSSO != null && (
                        <Flex vertical gap={24} style={{ marginBottom: 24 }}>
                            <div>
                                <Title level={4} style={{ margin: '0 0 8px 0' }}>
                                    Quét Mã vạch QR
                                </Title>
                                <span style={{ opacity: '0.6', fontSize: 14, fontFamily: 'BlinkMacSystemFont' }}>
                                    Thiết lập tài khoản mới trong ứng dụng xác thực của bạn và quét mã vạch QR sau
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <img src={urlSSO} style={{ width: 240, height: 240 }} />
                            </div>
                        </Flex>
                    )}
                    <Form
                        form={formOTP}
                        name="otp-form"
                        onFinish={onFinishOTP}
                        layout="vertical"
                        onValuesChange={(changedValues) => setOtpValue(changedValues.totp)}
                    >
                        <InputTextField
                            name="totp"
                            fieldProps={{ prefix: <LockOutlined /> }}
                            placeholder={intl.formatMessage(commonMessage.otp)}
                            size="large"
                            required
                            type={'number'}
                            rules={[
                                {
                                    required: true,
                                    validator: checkUserName,
                                },
                            ]}
                        />
                        <Flex justify="end" gap={8}>
                            <Button
                                type="primary"
                                size="large"
                                loading={loading}
                                htmlType="submit"
                                style={{ width: '20%' }}
                                disabled={!otpValue}
                            >
                                {intl.formatMessage(commonMessage.confirm)}
                            </Button>
                            <ConfigProvider
                                button={{
                                    className: styles.button,
                                }}
                            >
                                <Button
                                    size="large"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsMfaSSO(null);
                                        setUrlSSO(null);
                                        formOTP.resetFields();
                                        setOtpValue('');
                                    }}
                                    style={{ width: 'max-content' }}
                                >
                                    {intl.formatMessage(message.cancel)}
                                </Button>
                            </ConfigProvider>
                        </Flex>
                    </Form>
                </div>
            )}
        </div>
    );
};

export default LoginPage;
