//stores the logic for the routes in the listings route file

const { cloudinary } = require("../cloudConfig");
const Listing = require("../models/listing");

//index route
module.exports.index = async (req, res) => {

  let { category } = req.query;
  let allListing;
  
  if(category){
    allListing = await Listing.find({category : category});
  } else{
    allListing = await Listing.find({});
  }

  res.render("listings/index.ejs", { allListing });
};

//new route
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

//create route
module.exports.createListing = async (req, res, next) => {

  //url and filename of the image uploaded to cloudinary
  let url = req.file.path;
  let filename = req.file.filename;

  let newListing = new Listing(req.body.listing);

  //for associating the listing with the user who created it
  newListing.owner = req.user._id;

  newListing.image = { filename , url };

  await newListing.save();
  
  req.flash("success", "New listing created!");
  res.redirect("/listings");
};

//show route
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

//edit route
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  let originalUrl = listing.image.url;
  let modifiedUrl = originalUrl.replace("/upload","/upload/h_250,w_300");

  res.render("listings/edit.ejs", { listing , modifiedUrl });
};

//edit 
module.exports.updateListing = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);

  // Update normal listing fields
  Object.assign(listing, req.body.listing);

  let oldImage;

  if(req.file){

    //old image for deletion
    oldImage = listing.image.filename ;

    let url = req.file.path;
    let filename = req.file.filename;

    listing.image = { filename , url };
  }

  await listing.save();

  if(oldImage){
    await cloudinary.uploader.destroy(oldImage);
  }
  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

//delete route
module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findById(id);

  if (listing.image && listing.image.filename) {
    await cloudinary.uploader.destroy(listing.image.filename);
  }

  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};
