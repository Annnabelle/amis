import { useTranslation } from "react-i18next";
import { notify } from 'shared/lib/notify';
import { routes } from "shared/config/routes";
import { useParams } from "react-router-dom";
import {useEffect, useMemo} from "react";
import {
    useGetCompanyByIdQuery,
    useUpdateCompanyMutation,
} from "entities/organization/api";
import {
    useGetRegionsQuery,
    useLazyGetDistrictsByRegionQuery,
} from "entities/references/api";
import {
    getReferenceLabel,
    getReferenceValue,
    resolveReferenceValue,
} from "entities/references/lib/referenceValue";
import { getApiErrorMessage } from "shared/api";
import { endpointAccessMap } from "shared/config/endpointAccessMap";
import { RequiredDataAlert } from "entities/access/ui";
import { mapCompanyFormToUpdateDto } from 'entities/organization/mappers';
import type { CompanyFormValues } from 'entities/organization/types';
import MainLayout from "widgets/appShell";
import Heading from "shared/ui/mainHeading";
import CustomButton from "shared/ui/button";
import FormComponent from "shared/ui/formComponent";
import { FormActions, FormGrid, FormRow, SelectField, TextField } from "shared/ui/form";
import PhoneInput from "shared/ui/phoneInput";
import {Form} from "antd";
import { normalizeLanguage } from 'shared/lib/language';
import { useNavigationBack } from 'shared/lib/utils';

const OrganizationsEdit = () => {
    const { t, i18n } = useTranslation();
    const navigateBack = useNavigationBack();
    const { id } = useParams<{ id: string }>();
    const { data: organizationById, error: companyError } = useGetCompanyByIdQuery(
        { id: id ?? '' },
        { skip: !id }
    );
    const [updateCompany] = useUpdateCompanyMutation();
    const [form] = Form.useForm<CompanyFormValues>()
    const currentLanguage = normalizeLanguage(i18n.language);
    const {
        data: regions = [],
        isFetching: regionsLoading,
        error: regionsError,
    } = useGetRegionsQuery();
    const [loadDistricts, { data: districts = [], isFetching: districtsLoading }] =
        useLazyGetDistrictsByRegionQuery();
    /** Без справочников регион и район не выбрать, а без них не сохранить. */
    const referencesError = regionsError
        ? getApiErrorMessage(regionsError, t('common.error'))
        : null;
    const organizationError = companyError
        ? getApiErrorMessage(companyError, t('common.error'))
        : null;
    const regionId = Form.useWatch(["address", "regionId"], form);
    const regionOptions = useMemo(
        () =>
            regions.map((region) => ({
                value: getReferenceValue(region),
                label: getReferenceLabel(region, currentLanguage),
            })),
        [regions, currentLanguage]
    );
    const districtOptions = useMemo(
        () =>
            districts.map((district) => ({
                value: getReferenceValue(district),
                label: getReferenceLabel(district, currentLanguage),
            })),
        [districts, currentLanguage]
    );

    /** Район выбирается внутри региона: смена региона сбрасывает выбор. */
    const handleRegionChange = (value: string) => {
        form.setFieldValue(["address", "districtId"], undefined);
        void loadDistricts({ regionId: value }, true);
    };
    // const productGroupReferences = useAppSelector(
    //     (state) => state.references.references.productGroup
    // ) ?? [];

    /**
     * У записей, заведённых до перехода на идентификаторы, регион лежит
     * названием — оно подбирается по справочнику, иначе список пуст и
     * компания не сохранится.
     */
    const addressRegionId =
        organizationById?.address?.regionId ??
        resolveReferenceValue(regions, organizationById?.address?.region);
    const addressDistrictName = organizationById?.address?.district;
    const addressDistrictId = organizationById?.address?.districtId;

    /** Регион подставляется отдельно: справочник приходит позже карточки. */
    useEffect(() => {
        if (!addressRegionId) return;
        if (form.getFieldValue(["address", "regionId"])) return;

        form.setFieldValue(["address", "regionId"], addressRegionId);
    }, [addressRegionId, form]);

    useEffect(() => {
        if (!addressRegionId) return;

        void loadDistricts({ regionId: addressRegionId }, true);
    }, [addressRegionId, loadDistricts]);

    /**
     * Район известен только после того, как подтянулись районы региона.
     * Подставляется один раз: выбранный руками район и смена региона
     * пользователем остаются нетронутыми.
     */
    useEffect(() => {
        if (!districts.length) return;
        if (regionId !== addressRegionId) return;
        if (form.getFieldValue(["address", "districtId"])) return;

        form.setFieldValue(
            ["address", "districtId"],
            addressDistrictId ?? resolveReferenceValue(districts, addressDistrictName)
        );
    }, [districts, regionId, addressRegionId, addressDistrictId, addressDistrictName, form]);

    useEffect(() => {
        if (organizationById) {
            form.setFieldsValue({
                displayName: organizationById.displayName,

                tin: organizationById.tin,

                legalName: organizationById.legalName,

                director: organizationById.responsibleEmployees.director?.name
                    ? [
                        organizationById.responsibleEmployees.director.name.last,
                        organizationById.responsibleEmployees.director.name.first,
                        organizationById.responsibleEmployees.director.name.middle,
                    ].filter(Boolean).join(" ")
                    : undefined,

                address: {
                    address: organizationById.address?.address,
                },

                bankDetails: {
                    bankName: organizationById.bankDetails?.bankName,
                    ccea: organizationById.bankDetails?.ccea,
                    account: organizationById.bankDetails?.account,
                    mfo: organizationById.bankDetails?.mfo,
                },

                contacts: {
                    phone: organizationById.contacts?.phone,
                    email: organizationById.contacts?.email,
                    url: organizationById.contacts?.url,
                    person: organizationById.contacts?.person,
                },

                status: organizationById.status,
            })
        }
    }, [organizationById, form])

    const directorName = organizationById?.responsibleEmployees.director?.name
        ? [
            organizationById.responsibleEmployees.director.name.last,
            organizationById.responsibleEmployees.director.name.first,
            organizationById.responsibleEmployees.director.name.middle,
        ].filter(Boolean).join(" ")
        : "";


    const handleUpdateOrganization = async (values: CompanyFormValues) => {
        if (!id) return;

        try {
            // Карточка перечитается сама: мутация инвалидирует тег компании.
            await updateCompany({ id, data: mapCompanyFormToUpdateDto(values) }).unwrap();
            notify.success(t('organizations.messages.success.updateUser'));
        } catch (err) {
            notify.error(
                getApiErrorMessage(err, t('organizations.messages.error.updateUser'))
            );
        }
    };

    // const referencesProductGroups = useMemo(() => {
    //     return productGroupReferences.reduce((acc, item) => {
    //         acc[item.alias] = item.title[lang] ?? ""; // title is MultiLanguage, pick current lang
    //         return acc;
    //     }, {} as Record<string, string>);
    // }, [productGroupReferences, lang]);

  return (
    <MainLayout>
        <RequiredDataAlert
            endpoints={[
                endpointAccessMap.companiesRead,
                endpointAccessMap.referencesRead,
            ]}
            errors={[organizationError, referencesError]}
        />
        <FormComponent
            form={form}
            onFinish={(values) => {
                handleUpdateOrganization(values);
            }}
        >
        <Heading title={organizationById?.displayName ?? ''} isTest={organizationById?.isTest} subtitle={t('organizations.subtitle')}>
            <FormActions>
                <CustomButton type="submit">{t('btn.save')} </CustomButton>
                <CustomButton onClick={() => navigateBack(routes.companies())}>{t('btn.back')}</CustomButton>
            </FormActions>
        </Heading>
        <div className="box">
            <div className="box-container">
                {organizationById  && (
                    <FormGrid>
                        <FormRow>
                            <TextField name="displayName" label={t('organizations.addUserForm.label.displayName')} initialValue={organizationById.displayName} placeholder={t('organizations.addUserForm.placeholder.displayName')} />
                        </FormRow>
                        <FormRow>
                            <TextField name="director" label={t('organizations.addUserForm.label.director')} initialValue={directorName} placeholder={t('organizations.addUserForm.placeholder.director')} />
                        </FormRow>
                        <div className="form-divider-title">
                            <h4 className="title">{t('organizations.subtitles.address')} </h4>
                        </div>
                        <FormRow>
                            <SelectField
                                name={['address', 'regionId']}
                                label={t('organizations.addUserForm.label.region')}
                                rules={[{ required: true, message: t('organizations.addUserForm.validation.required.region') }]}
                                loading={regionsLoading}
                                options={regionOptions}
                                onChange={handleRegionChange}
                                placeholder={t('organizations.addUserForm.placeholder.region')}
                            />
                            <SelectField
                                name={['address', 'districtId']}
                                label={t('organizations.addUserForm.label.district')}
                                rules={[{ required: true, message: t('organizations.addUserForm.validation.required.district') }]}
                                disabled={!regionId}
                                loading={districtsLoading}
                                options={districtOptions}
                                placeholder={t('organizations.addUserForm.placeholder.district')}
                            />
                        </FormRow>
                        <FormRow>
                            <TextField name={['address', 'address']} label={t('organizations.addUserForm.label.address')} initialValue={organizationById.address.address} rules={[{ required: true, message: t('organizations.addUserForm.validation.required.address') }]} placeholder={t('organizations.addUserForm.placeholder.address')} />
                        </FormRow>
                        <div className="form-divider-title">
                            <h4 className="title">{t('organizations.subtitles.bankDetails')}</h4>
                        </div>
                        <FormRow>
                            <TextField name={['bankDetails', 'bankName']} label={t('organizations.addUserForm.label.bankName')} initialValue={organizationById?.bankDetails?.bankName} placeholder={t('organizations.addUserForm.placeholder.bankName')} />
                            <TextField name={['bankDetails', 'ccea']} label={t('organizations.addUserForm.label.ccea')} initialValue={organizationById?.bankDetails?.ccea} placeholder={t('organizations.addUserForm.placeholder.ccea')} />
                        </FormRow>
                        <FormRow>
                            <TextField name={['bankDetails', 'account']} label={t('organizations.addUserForm.label.account')} initialValue={organizationById?.bankDetails?.account} placeholder={t('organizations.addUserForm.placeholder.account')} />
                            <TextField name={['bankDetails', 'mfo']} label={t('organizations.addUserForm.label.mfo')} initialValue={organizationById?.bankDetails?.mfo} placeholder={t('organizations.addUserForm.placeholder.mfo')} />
                        </FormRow>
                        <div className="form-divider-title">
                            <h4 className="title">{t('organizations.subtitles.contactDetails')} </h4>
                        </div>
                        <FormRow>
                            <Form.Item className="input" name={['contacts', 'phone']} label={t('organizations.addUserForm.label.phone')}>
                                <PhoneInput />
                            </Form.Item>
                            <TextField name={['contacts', 'email']} label={t('organizations.addUserForm.label.email')} initialValue={organizationById.contacts.email} placeholder={t('organizations.addUserForm.placeholder.email')} />
                        </FormRow>
                        <FormRow>
                            <TextField name={['contacts', 'url']} label={t('organizations.addUserForm.label.url')} initialValue={organizationById.contacts.url} placeholder={t('organizations.addUserForm.placeholder.url')} />
                            <TextField name={['contacts', 'person']} label={t('organizations.addUserForm.label.person')} initialValue={organizationById.contacts.person} placeholder={t('organizations.addUserForm.placeholder.person')} />
                        </FormRow>
                        <FormActions>
                            <CustomButton variant="outline" type="submit">{t('btn.save')} </CustomButton>
                        </FormActions>
                    </FormGrid>
                )}
            </div>
        </div>
        </FormComponent>
    </MainLayout>
  )
}

export default OrganizationsEdit


