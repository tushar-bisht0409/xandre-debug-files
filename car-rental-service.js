const Amadeus = require('amadeus');
const axios = require('axios');
const { json } = require('express');


class CarRentalService {
    constructor(channel) {
        this.channel = channel
        this.amadeus = new Amadeus({
            clientId: process.env.AMADEUS_CLIENT_ID,
            clientSecret: process.env.AMADEUS_CLIENT_SECRET,
            hostname: "production",
        });
    }

    async searchCarRentals(searchData) {
        try {
            const { startLocationCode, endAddressLine, endZipCode, endCountryCode, coordinates, passengers, startDateTime } = searchData;
            console.log('Searching car rentals:', searchData);

            const geoCode = coordinates?.lat + ',' + coordinates?.long;

            const response = await this.amadeus.shopping.transferOffers.post({
                startLocationCode: startLocationCode,
                endAddressLine: endAddressLine,
                endZipCode: endZipCode,
                endCountryCode: endCountryCode,
                endGeoCode: geoCode,


                // startLocationCode: "CDG",
                // endAddressLine: "Avenue Anatole France, 5",
                // endZipCode: "75007",
                // endCountryCode: "FR",
                // endGeoCode: "48.859466,2.2976965",

                startDateTime: startDateTime || "2025-11-10T10:30:00",

                transferType: "PRIVATE",
                // startDateTime: startDateTime,
                passengers: passengers || 2,
                currencyCode:'JPY'
            })

            console.log('Car rental search response:', JSON.parse(response.body));
            return response.data !== undefined ? response.data : JSON.parse(response.body);
        } catch (error) {
            console.error('Error searching car rentals:', error);
        }
    }

    async bookCarRental(bookingdata) {
        try {
            const {id,passengers}=bookingdata
            console.log("data in booking car-rental",bookingdata)
            const offerId = id;

            const orderResponse = await this.amadeus.ordering.transferOrders.post({
                data: {
                    note: "Note to driver",
                    passengers: [
                       passengers
                    ],
                },
            },
                offerId
            )
            if(orderResponse.result?.errors && orderResponse.result?.errors.length > 0){
                console.log("orderResponse",JSON.stringify(orderResponse) )
                throw new Error("Failed to book car")
            }
          
            return orderResponse;
        } catch (error) {
            console.log("throwing error",error)
            throw new Error(error)
        }
    }

    async orderManagement(orderData) {
        try {
            const searchResponse = await amadeus.shopping.transferOffers.post({
                startLocationCode: "CDG",
                endAddressLine: "Avenue Anatole France, 5",
                endCityName: "Paris",
                endZipCode: "75007",
                endCountryCode: "FR",
                endName: "Souvenirs De La Tour",
                endGeoCode: "48.859466,2.2976965",
                transferType: "PRIVATE",
                startDateTime: "2023-11-10T10:30:00",
                providerCodes: "TXO",
                passengers: 2,
                stopOvers: [
                    {
                        duration: "PT2H30M",
                        sequenceNumber: 1,
                        addressLine: "Avenue de la Bourdonnais, 19",
                        countryCode: "FR",
                        cityName: "Paris",
                        zipCode: "75007",
                        name: "De La Tours",
                        geoCode: "48.859477,2.2976985",
                        stateCode: "FR",
                    },
                ],
                startConnectedSegment: {
                    transportationType: "FLIGHT",
                    transportationNumber: "AF380",
                    departure: {
                        localDateTime: "2023-11-10T09:00:00",
                        iataCode: "NCE",
                    },
                    arrival: {
                        localDateTime: "2023-11-10T10:00:00",
                        iataCode: "CDG",
                    },
                },
                passengerCharacteristics: [
                    {
                        passengerTypeCode: "ADT",
                        age: 20,
                    },
                    {
                        passengerTypeCode: "CHD",
                        age: 10,
                    },
                ],
            });

            // Retrieve offer ID from the response of the first endpoint (Transfer Search API)
            const offerId = searchResponse.data[0].id;
            // Book the first transfer from Transfer Search API via Transfer Booking API
            const orderResponse = await amadeus.ordering.transferOrders.post(
                {
                    data: {
                        note: "Note to driver",
                        passengers: [
                            {
                                firstName: "John",
                                lastName: "Doe",
                                title: "MR",
                                contacts: {
                                    phoneNumber: "+33123456789",
                                    email: "user@email.com",
                                },
                                billingAddress: {
                                    line: "Avenue de la Bourdonnais, 19",
                                    zip: "75007",
                                    countryCode: "FR",
                                    cityName: "Paris",
                                },
                            },
                        ],
                        agency: {
                            contacts: [
                                {
                                    email: {
                                        address: "abc@test.com",
                                    },
                                },
                            ],
                        },
                        payment: {
                            methodOfPayment: "CREDIT_CARD",
                            creditCard: {
                                number: "4111111111111111",
                                holderName: "JOHN DOE",
                                vendorCode: "VI",
                                expiryDate: "0928",
                                cvv: "111",
                            },
                        },
                        extraServices: [
                            {
                                code: "EWT",
                                itemId: "EWT0291",
                            },
                        ],
                        equipment: [
                            {
                                code: "BBS",
                            },
                        ],
                        corporation: {
                            address: {
                                line: "5 Avenue Anatole France",
                                zip: "75007",
                                countryCode: "FR",
                                cityName: "Paris",
                            },
                            info: {
                                AU: "FHOWMD024",
                                CE: "280421GH",
                            },
                        },
                        startConnectedSegment: {
                            transportationType: "FLIGHT",
                            transportationNumber: "AF380",
                            departure: {
                                uicCode: "7400001",
                                iataCode: "CDG",
                                localDateTime: "2023-03-27T20:03:00",
                            },
                            arrival: {
                                uicCode: "7400001",
                                iataCode: "CDG",
                                localDateTime: "2023-03-27T20:03:00",
                            },
                        },
                        endConnectedSegment: {
                            transportationType: "FLIGHT",
                            transportationNumber: "AF380",
                            departure: {
                                uicCode: "7400001",
                                iataCode: "CDG",
                                localDateTime: "2023-03-27T20:03:00",
                            },
                            arrival: {
                                uicCode: "7400001",
                                iataCode: "CDG",
                                localDateTime: "2023-03-27T20:03:00",
                            },
                        },
                    },
                },
                offerId
            );

            console.log(orderResponse);
        } catch (error) {
            console.error('Error managing order:', error);
        }
    }

    async getLatLongFromAddress(address) {
        try {
            // Step 1: Use Place Autocomplete API to get place_id
            const autocompleteUrl = `https://maps.googleapis.com/maps/api/place/autocomplete/json`;
            const autoResponse = await axios.get(autocompleteUrl, {
                params: {
                    input: address,
                    key: "AIzaSyBUkXvRCAZUkzJm_SzSPBB5S5-oVTOd7bE",
                },
            });

            const predictions = autoResponse.data.predictions;
            if (!predictions.length) return null;

            const placeId = predictions[0].place_id;

            // Step 2: Use Place Details API to get lat/lng
            const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json`;
            const detailsResponse = await axios.get(detailsUrl, {
                params: {
                    place_id: placeId,
                    key: "AIzaSyBUkXvRCAZUkzJm_SzSPBB5S5-oVTOd7bE",
                    fields: 'geometry,formatted_address,address_component'
                },
            });

            const result = detailsResponse.data.result;
            const location = result.geometry.location;
            const components = result.address_components || [];
            console.log(JSON.stringify(detailsResponse.data, null, 2));

            return {
                lat: location.lat,
                lng: location.lng,
                zipCode: components.find(comp => comp.types.includes('postal_code'))?.long_name || null,
                countryCode: components.find(comp => comp.types.includes('country'))?.short_name || null,
                formatedAddress: result.formatted_address || null,
            };

        } catch (error) {
            console.error('Error fetching location:', error.response?.data || error.message);
            return null;
        }
    }
}

module.exports = CarRentalService;
