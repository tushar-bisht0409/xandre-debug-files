const Amadeus = require("amadeus");
const axios = require("axios");
const { formatDate } = require("../utils");

class HotelService {
  constructor(channel) {
    this.channel = channel;
    this.amadeus = new Amadeus({
      clientId: process.env.AMADEUS_CLIENT_ID,
      clientSecret: process.env.AMADEUS_CLIENT_SECRET,
      hostname: "production",
    });
  }

  async getHotels(lat, long) {
    try {
     const hotels =
      await this.amadeus.referenceData.locations.hotels.byGeocode.get({
        latitude: lat,
        longitude: long,
      });

    return hotels;   
    } catch (error) {
        console.log("error in fetching hotel ratings", err);
    }
   
  }

  async getHotelRatings(hotelId) {
    try {
      const response = await this.amadeus.eReputation.hotelSentiments.get({
        hotelIds: hotelId,
      });
      console.log("response from amadeus ----->", response);
      if (response && response.data) {
        return response.data;
      }
    } catch (err) {
      console.log("error in fetching hotel ratings", err);
    }
  }

  async getHotelPricing(hotelId, adults, checkInDate, checkOutDate) {
    try {
      const checkIn = formatDate(checkInDate);
      const checkOut = formatDate(checkOutDate);
      console.log(
        " Hotel Id and =====>>>",
        hotelId,
        adults,
        checkInDate,
        checkOutDate
      );

      const pricingResponse = await this.amadeus.shopping.hotelOffersSearch.get(
        {
          hotelIds: hotelId,
          adults: adults,
          checkInDate: checkIn,
          checkOutDate: checkOut,
        }
      );
      // console.log("get", pricingResponse);
      return pricingResponse;
    } catch (err) {
      console.log("error in pricing",err);
      // if (err.description[0].status === 400) {
      //   return {
      //     status: err.description[0].status,
      //     message: err.description[0].title,
      //   };
      // } else if (err.description[0].status === 404) {
      //   return {
      //     status: err.description[0].status,
      //     message: err.description[0].title,
      //   };
      // } else if (err.description[0].status === 431) {
      //   return {
      //     status: err.description[0].status,
      //     message: err.description[0].title,
      //   };
      // } else if (err.description[0].status === 424) {
      //   return {
      //     status: err.description[0].status,
      //     message: err.description[0].title,
      //   };
      // }
      // console.log("error in pricing", err.description[0].status);
    }
  }

  async bookHotel(offerId, guests) {
    try {
   
      const response = await this.amadeus.booking.hotelBookings.post({
        data: {
          offerId: offerId,
          guests: guests,
        },
      });
      return response;
    } catch (err) {
      console.log("err in hotel",JSON.stringify(err))
      throw new Error(err)
    }
  }

  async hotelGoogle(lat, long, keyword) {
    try {
      const radius = 15000;
      const apiKey = process.env.GOOGLE_MAP_API_KEY;
      const nearBySearchUrl =
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json";
      const location = `${lat}%2C${long}`;
      const url = `${nearBySearchUrl}?location=${location}&radius=${radius}&keyword=${keyword}&key=${apiKey}`;

      const response = await axios.get(url);

      // console.log(JSON.stringify(response.data.results, null, 6));
      return response.data.results;
    } catch (error) {
      console.log("Error while searching service: ", error);
    }
  }

  async getPlaceDetails(place_id) {
    try {
      const apiKey = process.env.GOOGLE_MAP_API_KEY;
      const placeDetailUrl =
        "https://maps.googleapis.com/maps/api/place/details/json";
      const url = `${placeDetailUrl}?place_id=${place_id}&key=${apiKey}`;

      const response = await axios.get(url);
      console.log(JSON.stringify(response.data.results, null, 6));
      return response.data.result;
    } catch (error) {
      console.log("Error while searching service: ", error);
    }
  }
}

module.exports = HotelService;
