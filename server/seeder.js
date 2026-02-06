const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const importData = async () => {
    await connectDB();

    try {
        await Order.deleteMany();
        await Product.deleteMany();
        await User.deleteMany();

        const users = [
            {
                name: 'Admin User',
                email: 'admin@toysports.com',
                password: 'Admin@123',
                role: 'admin',
                phone: '9876543210',
                address: 'ToySports HQ, Admin Building'
            },
            {
                name: 'Alex User',
                email: 'alex@example.com',
                password: 'User@123',
                role: 'user',
                phone: '1234567890',
                address: '123 Test Street'
            }
        ];

        for (const user of users) {
            await User.create(user);
        }

        console.log('Users Imported!');

        const products = [
            // Trending
            {
                name: "Pro Stunt Drone",
                price: 129.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "9+",
                isNew: true,
                isTrending: true,
                image: "/images/products/drone.png",
                rating: 4.8,
                reviews: 124,
                description: "Experience the thrill of flight with the Pro Stunt Drone. Featuring 4K camera capabilities, 360-degree flip gestures, and specific stability controls.",
                colors: ["#333333", "#FFFFFF", "#FF0000"],
                features: ["4K Camera", "30min Flight Time", "Auto-Return"],
                stock: 20
            },
            {
                name: "Rare Trading Card Pack",
                price: 15.99,
                category: "Cards",
                subCategory: "Collectibles",
                age: "6+",
                isNew: true,
                isTrending: true,
                image: "/images/products/cards.png",
                rating: 4.5,
                reviews: 42,
                description: "Unleash the power of rare collectibles with this premium trading card pack. Contains exclusive holographic cards.",
                colors: ["#FFD700", "#C0C0C0"],
                features: ["Holographic Cards", "Limited Edition", "Protective Sleeves"],
                stock: 50
            },
            {
                name: "Luxury Gift Box",
                price: 59.99,
                category: "Gifts",
                subCategory: "Assorted",
                age: "All",
                isNew: false,
                isTrending: true,
                image: "/images/products/giftbox.png",
                rating: 4.9,
                reviews: 15,
                description: "A curated selection of premium items perfect for any occasion. Beautifully wrapped and ready to gift.",
                colors: ["#FF69B4", "#FFFFFF"],
                features: ["Premium Wrapping", "Customizable Note", "Assorted Goodies"],
                stock: 15
            },
            {
                name: "Elite Basketball",
                price: 45,
                category: "Sports",
                subCategory: "Outdoor Games",
                isNew: false,
                isTrending: true,
                image: "/images/products/basketball.png",
                rating: 4.9,
                reviews: 89,
                description: "Dominate the court with the Elite Basketball. Engineered for indoor and outdoor play, it offers superior grip and consistent bounce.",
                colors: ["#D35400", "#2C3E50"],
                features: ["Microfiber Grip", "Official Size 7", "Moisture Wicking"],
                stock: 30
            },
            {
                name: "Smart Robot Kit",
                price: 89.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "9+",
                isNew: true,
                image: "/images/products/robot.png",
                rating: 4.7,
                reviews: 56,
                description: "Build, code, and play! The Smart Robot Kit introduces kids to STEM concepts through fun, hands-on assembly and app-controlled programming.",
                colors: ["#3498DB", "#9B59B6"],
                features: ["App Controlled", "Voice Commands", "Obstacle Avoidance"],
                stock: 10
            },
            {
                name: "Speed Skates",
                price: 150,
                category: "Sports",
                subCategory: "Outdoor Games",
                isNew: false,
                image: "/images/products/skates.png",
                rating: 4.6,
                reviews: 42,
                description: "Hit the rink or the streets with these high-performance Speed Skates. Adjustable sizing and ABEC-7 bearings ensure a smooth, fast ride.",
                colors: ["#000000", "#E74C3C", "#F1C40F"],
                features: ["ABEC-7 Bearings", "Adjustable Size", "Breathable Liner"],
                stock: 25
            },
            // Toys
            {
                name: "Mega Building Blocks",
                price: 34.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "3-5",
                image: "/images/products/blocks.png",
                rating: 4.5,
                reviews: 300,
                description: "Unleash creativity with 100+ colorful building blocks. Safe for toddlers and endless fun for older kids.",
                colors: ["#E74C3C", "#3498DB", "#2ECC71", "#F1C40F"],
                features: ["BPA Free", "Storage Container", "100 Pieces"],
                stock: 40
            },
            {
                name: "RC Racing Car",
                price: 59.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "6-8",
                image: "/images/products/rc_car.png",
                rating: 4.6,
                reviews: 150,
                description: "Fast, furious, and fun. This RC car hits speeds up to 20mph.",
                colors: ["#FF0000", "#0000FF"],
                features: ["Rechargeable", "All-Terrain", "2.4GHz Remote"],
                stock: 15
            },
            {
                name: "Cuddly Giant Bear",
                price: 29.99,
                category: "Toys",
                subCategory: "Soft Toys",
                age: "0-2",
                image: "/images/products/bear.png",
                rating: 4.9,
                reviews: 500,
                description: "The ultimate huggable companion. 4 feet of soft plush goodness.",
                colors: ["#8D6E63", "#ECF0F1"],
                features: ["Hypoallergenic", "Washable", "Super Soft"],
                stock: 60
            },
            {
                name: "Digital Microscope",
                price: 79.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "9+",
                isNew: true,
                isTrending: true,
                image: "/images/products/microscope.png",
                rating: 4.7,
                reviews: 80,
                description: "Explore the microscopic world with 1000x zoom and LCD screen.",
                colors: ["#FFFFFF"],
                features: ["1000x Zoom", "LCD Screen", "SD Card Slot"],
                stock: 12
            },
            {
                name: "Kids Electric Guitar",
                price: 49.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "6-8",
                image: "/images/products/guitar.png",
                rating: 4.4,
                reviews: 120,
                description: "Rock on! A perfectly sized electric guitar for aspiring musicians.",
                colors: ["#E74C3C", "#2C3E50"],
                features: ["Built-in Speaker", "Shoulder Strap", "Battery Powered"],
                stock: 22
            },
            {
                name: "Plush Elephant",
                price: 25,
                category: "Toys",
                subCategory: "Soft Toys",
                age: "0-2",
                image: "/images/products/elephant.png",
                rating: 4.8,
                reviews: 90,
                description: "Soft and safe plush elephant for babies.",
                colors: ["#95A5A6"],
                features: ["Embroidered Eyes", "Machine Washable"],
                stock: 45
            },
            {
                name: "Superhero Action Figure",
                price: 15.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "3-5",
                image: "/images/products/action_figure.png",
                rating: 4.8,
                reviews: 60,
                description: "Poseable action figure with accessories.",
                colors: ["#3498DB"],
                features: ["Articulated Joints", "Collector Box"],
                stock: 100
            },
            {
                name: "Dollhouse Mansion",
                price: 120,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "6-8",
                isNew: true,
                image: "/images/products/dollhouse.png",
                rating: 4.9,
                reviews: 45,
                description: "A 3-story wooden dollhouse with furniture included.",
                colors: ["#FFC0CB"],
                features: ["Wooden Construction", "Furniture Set", "3 Stories"],
                stock: 8
            },
            {
                name: "Space Explorer Set",
                price: 45.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "3-5",
                image: "/images/products/space_set.png",
                rating: 4.6,
                reviews: 70,
                description: "Blast off with a rocket ship, rover, and astronaut figures.",
                colors: ["#FFFFFF"],
                features: ["Light & Sound", "Openable Doors"],
                stock: 18
            },
            {
                name: "Wooden Train Set",
                price: 39.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "3-5",
                image: "/images/products/train_set.png",
                rating: 4.7,
                reviews: 200,
                description: "Classic wooden tracks and magnetic trains compatible with major brands.",
                colors: ["#D35400"],
                features: ["50 Pieces", "Solid Wood", "Bridge Included"],
                stock: 35
            },
            {
                name: "Bunny Plushie",
                price: 19.99,
                category: "Toys",
                subCategory: "Soft Toys",
                age: "0-2",
                image: "/images/products/bunny.png",
                rating: 4.9,
                reviews: 110,
                description: "Cute bunny plushie with floppy ears.",
                colors: ["#FFFFFF", "#FFC0CB"],
                features: ["Super Soft", "Gift Ready"],
                stock: 55
            },
            {
                name: "Walkie Talkies",
                price: 29.99,
                category: "Toys",
                subCategory: "Hard Toys",
                age: "6-8",
                image: "/images/products/walkie_talkies.png",
                rating: 4.5,
                reviews: 180,
                description: "Long range communication for outdoor adventures.",
                colors: ["#2ECC71", "#3498DB"],
                features: ["3 Mile Range", "Flashlight", "Belt Clip"],
                stock: 28
            },
            // Sports
            {
                name: "Pro Tennis Racket",
                price: 110,
                category: "Sports",
                subCategory: "Outdoor Games",
                image: "/images/products/tennis_racket.png",
                rating: 4.8,
                reviews: 65,
                description: "Lightweight carbon fiber racket for power and control.",
                colors: ["#F1C40F", "#000000"],
                features: ["Carbon Fiber", "Pre-strung", "Grip Tape"],
                stock: 14
            },
            {
                name: "Official Soccer Ball",
                price: 35,
                category: "Sports",
                subCategory: "Outdoor Games",
                image: "/images/products/soccer_ball.png",
                rating: 4.7,
                reviews: 320,
                description: "FIFA approved match ball size 5.",
                colors: ["#FFFFFF"],
                features: ["Size 5", "FIFA Approved", "Durable Stitching"],
                stock: 100
            },
            // Gift Items
            {
                name: "Birthday Party Bundle",
                price: 79.99,
                category: "Gifts",
                subCategory: "Party Supplies",
                age: "All",
                isNew: true,
                image: "/images/products/party_bundle.png",
                rating: 4.8,
                reviews: 85,
                description: "Complete party package with decorations, balloons, party hats, and themed tableware. Perfect for memorable celebrations!",
                colors: ["#FF69B4", "#FFD700", "#9B59B6"],
                features: ["Decorations Set", "Serves 12 People", "Reusable Items"],
                stock: 40
            },
            {
                name: "Premium Chocolate Gift Tower",
                price: 49.99,
                category: "Gifts",
                subCategory: "Gourmet",
                age: "All",
                image: "/images/products/chocolate_tower.png",
                rating: 4.9,
                reviews: 156,
                description: "Indulgent tower of artisan chocolates featuring dark, milk, and white chocolate varieties. Elegantly packaged in a keepsake box.",
                colors: ["#8B4513", "#FFD700"],
                features: ["Handcrafted", "Premium Packaging", "Multiple Flavors"],
                stock: 25
            },
            {
                name: "Personalized Photo Album",
                price: 39.99,
                category: "Gifts",
                subCategory: "Keepsakes",
                age: "All",
                isTrending: true,
                image: "/images/products/photo_album.png",
                rating: 4.7,
                reviews: 92,
                description: "Beautiful leather-bound photo album with customizable cover. Holds up to 200 photos with acid-free pages to preserve precious memories.",
                colors: ["#8B4513", "#000000", "#FFFFFF"],
                features: ["Leather Bound", "200 Photo Capacity", "Custom Engraving"],
                stock: 35
            }
        ];

        await Product.insertMany(products);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();